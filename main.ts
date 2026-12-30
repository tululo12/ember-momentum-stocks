// Ember Momentum Stocks entrypoint.
// Copies the bind receipt into the grader output folder.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const target = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(target, { recursive: true });
copyFileSync(join(here, "PREDICTED.json"), join(target, "PREDICTED.json"));
console.log("bind receipt delivered");
