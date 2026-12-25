// Question banks are private: training/banks/ (not in git). The repository holds them only encrypted.
//   BANK_KEY=... node tools/course/banks.mjs pack     training/banks -> worker/src/banks.enc.js
//   BANK_KEY=... node tools/course/banks.mjs unpack   worker/src/banks.enc.js -> training/banks
// BANK_KEY is 32 random bytes in base64; the same value is the Worker secret BANK_KEY.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { seal, open } from "../../worker/src/vault.js";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dir = path.join(root, "training/banks"), enc = path.join(root, "worker/src/banks.enc.js");
const key = process.env.BANK_KEY, cmd = process.argv[2];
if (!key || !["pack", "unpack"].includes(cmd)) { console.error("usage: BANK_KEY=... node tools/course/banks.mjs pack|unpack"); process.exit(2); }
if (cmd === "pack") {
  const banks = {};
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".json")).sort()) banks[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  fs.writeFileSync(enc, "// Encrypted question banks (tools/course/banks.mjs). Do not edit.\nexport default \"" + await seal(banks, key) + "\";\n");
  console.log(Object.keys(banks).length, "banks packed");
} else {
  const banks = await open((await import(enc)).default, key);
  fs.mkdirSync(dir, { recursive: true });
  for (const [k, v] of Object.entries(banks)) fs.writeFileSync(path.join(dir, k + ".json"), JSON.stringify(v, null, 1));
  console.log(Object.keys(banks).length, "banks unpacked");
}
