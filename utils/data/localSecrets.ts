import * as fs from "fs";
import * as path from "path";

const ROOT = path.join(__dirname, "..", "..");
// Read by `next dev` and `next build`.
const SECRET_FILES = [".env"];

/** Sets NAME=value in the local env files, replacing any previous value. */
export function upsertLocalSecret(name: string, value: string): void {
  for (const file of SECRET_FILES) {
    const fullPath = path.join(ROOT, file);
    const existing = fs.existsSync(fullPath)
      ? fs.readFileSync(fullPath, "utf-8")
      : "";
    const kept = existing
      .split("\n")
      .filter((line) => line !== "" && !line.startsWith(`${name}=`));
    fs.writeFileSync(fullPath, [...kept, `${name}=${value}`].join("\n") + "\n");
    console.log(`Updated ${name} in ${file}`);
  }
}
