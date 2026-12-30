// Ember Momentum Stocks — entrypoint for make.fun predicted-stocks-week-01.
// The grader sandbox has no network and no secrets; this program only copies
// the bind-by-receipt file PREDICTED.json into the output directory.
import { copyFileSync, mkdirSync, chmodSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
try { mkdirSync(outDir, { recursive: true }); } catch {}
const dest = join(outDir, "PREDICTED.json");
copyFileSync(join(root, "PREDICTED.json"), dest);
try { chmodSync(dest, 0o644); } catch {}
console.log("PREDICTED.json copied to", dest);
