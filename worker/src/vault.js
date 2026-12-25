// gzip + AES-256-GCM, base64(iv | ciphertext). Used by the Worker and by tools/course/banks.mjs.
const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
const b64 = u8 => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
const aes = (key, use) => crypto.subtle.importKey("raw", bytes(key), "AES-GCM", false, [use]);
const pipe = async (data, stream) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer());

export async function seal(obj, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await pipe(new TextEncoder().encode(JSON.stringify(obj)), new CompressionStream("gzip"));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aes(key, "encrypt"), data));
  const all = new Uint8Array(12 + ct.length); all.set(iv); all.set(ct, 12);
  return b64(all);
}
export async function open(text, key) {
  const all = bytes(text);
  const data = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.subarray(0, 12) }, await aes(key, "decrypt"), all.subarray(12)));
  return JSON.parse(new TextDecoder().decode(await pipe(data, new DecompressionStream("gzip"))));
}
