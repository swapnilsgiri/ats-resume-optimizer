import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual
} from "node:crypto";
import type { LockedPayloadContent } from "./schemas";

const ENCRYPTION_VERSION = "v1";
const DOWNLOAD_TOKEN_VERSION = "dt1";
const DAY_MS = 24 * 60 * 60 * 1000;

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): Buffer {
  const padded = `${input}${"=".repeat((4 - (input.length % 4)) % 4)}`;
  return Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

function getSecretKey(secret = process.env.APP_SECRET): Buffer {
  if (!secret || secret.length < 16) {
    throw new Error("APP_SECRET must be set to at least 16 characters.");
  }

  return createHash("sha256").update(secret).digest();
}

function safeCompare(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function encryptResultPayload(
  input: Omit<LockedPayloadContent, "createdAt" | "expiresAt">,
  secret?: string
): string {
  const now = Date.now();
  const payload: LockedPayloadContent = {
    ...input,
    createdAt: now,
    expiresAt: now + DAY_MS
  };
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getSecretKey(secret), iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return [ENCRYPTION_VERSION, base64UrlEncode(iv), base64UrlEncode(authTag), base64UrlEncode(ciphertext)].join(".");
}

export function decryptResultPayload(lockedPayload: string, secret?: string): LockedPayloadContent {
  const [version, encodedIv, encodedTag, encodedCiphertext] = lockedPayload.split(".");

  if (version !== ENCRYPTION_VERSION || !encodedIv || !encodedTag || !encodedCiphertext) {
    throw new Error("Invalid locked payload.");
  }

  const decipher = createDecipheriv("aes-256-gcm", getSecretKey(secret), base64UrlDecode(encodedIv));
  decipher.setAuthTag(base64UrlDecode(encodedTag));

  const decrypted = Buffer.concat([
    decipher.update(base64UrlDecode(encodedCiphertext)),
    decipher.final()
  ]).toString("utf8");
  const payload = JSON.parse(decrypted) as LockedPayloadContent;

  if (payload.expiresAt < Date.now()) {
    throw new Error("Locked payload has expired.");
  }

  return payload;
}

export function createDownloadToken(optimizedResume: string, secret?: string): string {
  const body = base64UrlEncode(
    JSON.stringify({
      hash: createHash("sha256").update(optimizedResume).digest("hex"),
      expiresAt: Date.now() + DAY_MS
    })
  );
  const signature = base64UrlEncode(createHmac("sha256", getSecretKey(secret)).update(body).digest());

  return `${DOWNLOAD_TOKEN_VERSION}.${body}.${signature}`;
}

export function verifyDownloadToken(token: string, optimizedResume: string, secret?: string): boolean {
  const [version, body, signature] = token.split(".");

  if (version !== DOWNLOAD_TOKEN_VERSION || !body || !signature) {
    return false;
  }

  const expectedSignature = base64UrlEncode(createHmac("sha256", getSecretKey(secret)).update(body).digest());

  if (!safeCompare(signature, expectedSignature)) {
    return false;
  }

  const parsed = JSON.parse(base64UrlDecode(body).toString("utf8")) as {
    hash: string;
    expiresAt: number;
  };
  const currentHash = createHash("sha256").update(optimizedResume).digest("hex");

  return parsed.expiresAt > Date.now() && safeCompare(parsed.hash, currentHash);
}
