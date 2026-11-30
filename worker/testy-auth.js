const COOKIE = "testy_sesja";
const MAX_AGE = 60 * 60 * 12;

function bytesToHex(buffer) {
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return bytesToHex(signature);
}

function staleRowne(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function haslaZgodne(podane, oczekiwane) {
  if (!oczekiwane) return false;
  const encoder = new TextEncoder();
  const [left, right] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(String(podane ?? ""))),
    crypto.subtle.digest("SHA-256", encoder.encode(String(oczekiwane))),
  ]);
  const a = new Uint8Array(left);
  const b = new Uint8Array(right);
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function wystawToken(secret) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const nonce = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
  const body = `${exp}.${nonce}`;
  const signature = await hmac(secret, body);
  return `${body}.${signature}`;
}

export async function tokenWazny(token, secret) {
  if (!secret || !token) return false;
  const parts = String(token).split(".");
  if (parts.length !== 3) return false;
  const [exp, nonce, signature] = parts;
  if (!/^\d+$/.test(exp) || !/^[0-9a-f]+$/.test(nonce) || !/^[0-9a-f]+$/.test(signature)) return false;
  if (Number(exp) < Math.floor(Date.now() / 1000)) return false;
  const expected = await hmac(secret, `${exp}.${nonce}`);
  return staleRowne(signature, expected);
}

export function czytajCookie(request) {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === COOKIE) return rest.join("=");
  }
  return "";
}

export function naglowekCookie(token, secure) {
  const parts = [`${COOKIE}=${token}`, "HttpOnly", "SameSite=Lax", "Path=/", `Max-Age=${token ? MAX_AGE : 0}`];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}
