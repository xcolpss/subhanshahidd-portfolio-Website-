export const SESSION_COOKIE_NAME = "subhan_studio_session_v27";
export const LEGACY_SESSION_COOKIE_NAME = "subhan_studio_session_v22";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 2; // 2 hours strict server-side expiry

export interface SessionPayload {
  sub: string;
  iat: number;
  exp: number;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array {
  const padded =
    str.replace(/-/g, "+").replace(/_/g, "/") +
    "==".slice(0, (4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signSessionToken(
  username: string,
  secret: string
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: username,
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS,
  };
  const payloadStr = toBase64Url(
    new TextEncoder().encode(JSON.stringify(payload))
  );
  const key = await importHmacKey(secret);
  const sigBuf = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payloadStr)
  );
  return `${payloadStr}.${toBase64Url(new Uint8Array(sigBuf))}`;
}

export async function verifySessionToken(
  token: string | undefined,
  secret: string | undefined
): Promise<SessionPayload | null> {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadStr, sigStr] = parts;
  try {
    const key = await importHmacKey(secret);
    const sigBytes = fromBase64Url(sigStr);
    const sigBuffer = sigBytes.buffer.slice(
      sigBytes.byteOffset,
      sigBytes.byteOffset + sigBytes.byteLength
    ) as ArrayBuffer;
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBuffer,
      new TextEncoder().encode(payloadStr)
    );
    if (!valid) return null;
    const decoded = JSON.parse(
      new TextDecoder().decode(fromBase64Url(payloadStr))
    ) as SessionPayload;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export { SESSION_MAX_AGE_SECONDS };
