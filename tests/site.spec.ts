import { test, expect, type Page } from "@playwright/test";
import data from "../src/data/apps.json" with { type: "json" };

const pages = [
  { path: "./", title: /Apps/ },
  { path: "pipeline/", title: /Pipeline/ },
  { path: "status/", title: /Status/ },
  { path: "runbook/", title: /Runbook/ },
  { path: "about/", title: /About/ },
  ...data.apps.map((a) => ({ path: `apps/${a.id}/`, title: new RegExp(a.name) })),
];

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  return errors;
}

for (const p of pages) {
  test(`${p.path} loads with no errors`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(p.path);
    await expect(page).toHaveTitle(p.title);
    await expect(page.locator("h1")).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(errors, errors.join("\n")).toEqual([]);
  });
}

test("home lists every app on the platform", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByTestId("app-card")).toHaveCount(data.apps.length);
});

test("every link inside the site works", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const p of pages) {
    await page.goto(p.path);
    const hrefs = await page.locator("a[href^='/platform/']").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).getAttribute("href")!));
    hrefs.forEach((h) => seen.add(h));
  }
  for (const href of seen) {
    const res = await request.get(`http://localhost:4173${href}`);
    expect(res.status(), href).toBe(200);
  }
});

test("status shows this site as up and the private apps as not hosted", async ({ page }) => {
  await page.goto("status/");
  await expect(page.getByTestId("status-platform")).toHaveText(/^Up · /);
  for (const a of data.apps.filter((x) => !x.url)) {
    await expect(page.getByTestId(`status-${a.id}`)).toHaveText("Not hosted yet");
  }
});

test("health.json matches this build", async ({ request }) => {
  const res = await request.get("health.json");
  expect(res.ok()).toBeTruthy();
  const h = await res.json();
  expect(h.status).toBe("ok");
  expect(h.app).toBe("platform");
  if (process.env.GITHUB_SHA) expect(h.commit).toBe(process.env.GITHUB_SHA);
});

test("no private details on a public page", async ({ page }) => {
  // This site is public. The kids' names and the personal apps' details stay out of it.
  const banned = [/Aubree/i, /Kannon/i, /\bpf_/, /Planet Fitness/i, /\bSAP\b/];
  for (const p of pages) {
    await page.goto(p.path);
    const text = await page.locator("body").innerText();
    for (const b of banned) expect(text, `${p.path} mentions ${b}`).not.toMatch(b);
  }
});
