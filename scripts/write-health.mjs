// Writes dist/health.json so the pipeline and uptime check can see which commit is live.
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

let commit = process.env.GITHUB_SHA;
if (!commit) {
  try { commit = execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); }
  catch { commit = "local"; }
}
const health = { app: "platform", status: "ok", commit, builtAt: new Date().toISOString() };
writeFileSync("dist/health.json", JSON.stringify(health, null, 2) + "\n");
console.log("health.json:", health.commit.slice(0, 7));
