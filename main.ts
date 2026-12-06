import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(out, { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDir(name: string): void {
  const src = join(here, name);
  const dst = join(out, name);
  if (!existsSync(src)) {
    throw new Error(`missing ${name}/ directory next to main.ts`);
  }
  cpSync(src, dst, { recursive: true });
}

try {
  copyDir("game");
  copyDir("screenshots");
  const dossier = buildDossier(out, caps);
  // buildDossier returns the dossier document as UTF-8 bytes; write them
  // verbatim instead of re-encoding, so dossier.json stays valid JSON.
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log(`dossier written to ${join(out, "dossier.json")}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(err.message);
    process.exit(1);
  }
  throw err;
}
