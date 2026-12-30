import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

export const MAX_CV_BYTES = 2 * 1024 * 1024;
export const attachmentDir = path.resolve(here, "../storage/contact-attachments");

const TYPES = {
  ".pdf": {
    mimeType: "application/pdf",
    signature: [0x25, 0x50, 0x44, 0x46],
  },
  ".doc": {
    mimeType: "application/msword",
    signature: [0xd0, 0xcf, 0x11, 0xe0],
  },
  ".docx": {
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    signature: [0x50, 0x4b, 0x03, 0x04],
  },
};

const STORED_NAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(pdf|doc|docx)$/i;

function startsWith(bytes, signature) {
  if (!bytes || bytes.length < signature.length) {
    return false;
  }

  return signature.every((value, index) => bytes[index] === value);
}

export function extensionOf(filename) {
  const base = path.basename(String(filename || "")).toLowerCase();
  const dot = base.lastIndexOf(".");
  return dot >= 0 ? base.slice(dot) : "";
}

export function detectCvType(bytes, filename) {
  const extension = extensionOf(filename);
  const type = TYPES[extension];

  if (!type || !startsWith(bytes, type.signature)) {
    return {
      ok: false,
      message: "CV files must be a valid PDF, DOC, or DOCX document.",
    };
  }

  return {
    ok: true,
    extension,
    mimeType: type.mimeType,
  };
}

export function sanitizeOriginalName(filename) {
  const base = path
    .basename(String(filename || ""))
    .replace(/[^\w.\- ()]+/g, "")
    .slice(0, 255);

  return base || "cv";
}

export function isSafeStoredName(storedName) {
  return STORED_NAME_PATTERN.test(String(storedName || ""));
}

export function attachmentPath(storedName) {
  if (!isSafeStoredName(storedName)) {
    return null;
  }

  const resolvedDir = path.resolve(attachmentDir);
  const filePath = path.resolve(resolvedDir, storedName);

  if (!filePath.startsWith(`${resolvedDir}${path.sep}`)) {
    return null;
  }

  return filePath;
}

export async function saveCv(buffer, extension) {
  await fs.mkdir(attachmentDir, { recursive: true });
  const storedName = `${crypto.randomUUID()}${extension}`;
  const filePath = attachmentPath(storedName);

  if (!filePath) {
    throw new Error("Could not create a safe attachment path.");
  }

  await fs.writeFile(filePath, buffer, { flag: "wx", mode: 0o600 });
  return storedName;
}

export async function removeCv(storedName) {
  const filePath = attachmentPath(storedName);

  if (!filePath) {
    return;
  }

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}
