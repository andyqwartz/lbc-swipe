// Référence de ce que fera l'app : déchiffrer annonces.enc.json avec WebCrypto.
// Usage : LBC_PHRASE=... node tests/interop/dechiffrer.mjs <fichier>
import { readFileSync } from "node:fs";

const f = JSON.parse(readFileSync(process.argv[2], "utf8"));
const b64 = (s) => Uint8Array.from(Buffer.from(s, "base64"));
const subtle = globalThis.crypto.subtle;
const base = await subtle.importKey("raw", new TextEncoder().encode(process.env.LBC_PHRASE ?? ""), "PBKDF2", false, ["deriveKey"]);
const cle = await subtle.deriveKey(
  { name: "PBKDF2", salt: b64(f.salt), iterations: f.iter, hash: "SHA-256" },
  base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
const clair = await subtle.decrypt({ name: "AES-GCM", iv: b64(f.iv) }, cle, b64(f.data));
process.stdout.write(new TextDecoder().decode(clair));
