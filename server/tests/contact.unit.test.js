import assert from "node:assert/strict";
import { test } from "node:test";
import {
  validateInquiry,
  validateReply,
} from "../lib/contactInquiry.js";
import {
  attachmentPath,
  detectCvType,
  isSafeStoredName,
  sanitizeOriginalName,
} from "../lib/contactAttachments.js";
import {
  getSmtpConfig,
  sanitizeEmailError,
  sendInquiryReply,
} from "../lib/emailService.js";

const validGeneral = {
  full_name: "John Example",
  email: "JOHN@EXAMPLE.TEST",
  phone: "+251 91 1234567",
  subject: "Partnership question",
  category: "business_partnership",
  message: "We would like to discuss a logistics partnership.",
};

test("validates inquiry payload and rejects unknown fields", () => {
  const ok = validateInquiry(validGeneral);
  assert.equal(ok.ok, true);
  assert.equal(ok.spam, false);
  assert.equal(ok.value.email, "john@example.test");

  const unknown = validateInquiry({ ...validGeneral, role: "admin" });
  assert.equal(unknown.ok, false);
  assert.match(unknown.message, /Unsupported field/i);
});

test("validates honeypot and job application requirements", () => {
  const spam = validateInquiry({
    ...validGeneral,
    company_website: "bot-site.test",
  });
  assert.equal(spam.ok, true);
  assert.equal(spam.spam, true);

  const driver = validateInquiry({
    ...validGeneral,
    category: "driver_job_application",
    license_no: "DRV-9988",
    experience_years: "4",
  });
  assert.equal(driver.ok, true);
  assert.equal(driver.value.license_no, "DRV-9988");
  assert.equal(driver.value.experience_years, 4);

  const badDriver = validateInquiry({
    ...validGeneral,
    category: "driver_job_application",
  });
  assert.equal(badDriver.ok, false);
  assert.ok(badDriver.errors.license_no);
});

test("validates admin reply payloads", () => {
  const ok = validateReply({ body: "  Thank you for contacting us.  " });
  assert.equal(ok.ok, true);
  assert.equal(ok.value, "Thank you for contacting us.");

  assert.equal(validateReply({ body: "   " }).ok, false);
  assert.equal(validateReply({ body: "Hello", extra: "no" }).ok, false);
  assert.equal(validateReply({ body: "a".repeat(5001) }).ok, false);
});

test("validates CV types, original names, and safe stored paths", () => {
  const pdf = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]);
  assert.equal(detectCvType(pdf, "resume.pdf").mimeType, "application/pdf");
  assert.equal(detectCvType(pdf, "resume.docx").ok, false);

  assert.equal(
    sanitizeOriginalName("../../evil\"name<>.pdf"),
    "evilname.pdf",
  );

  const safeUuid = "123e4567-e89b-42d3-a456-426614174000.pdf";
  assert.equal(isSafeStoredName(safeUuid), true);
  assert.ok(attachmentPath(safeUuid));
  assert.equal(isSafeStoredName("../123e4567-e89b-42d3-a456-426614174000.pdf"), false);
  assert.equal(attachmentPath("../secret.env"), null);
});

test("parses SMTP config safely and fails cleanly when unconfigured", async () => {
  assert.equal(getSmtpConfig({}), null);
  assert.equal(
    getSmtpConfig({ SMTP_HOST: "smtp.example.test", SMTP_PORT: "587", SMTP_FROM: "noreply@example.test", SMTP_USER: "onlyuser" }),
    null,
  );
  assert.equal(
    getSmtpConfig({ SMTP_HOST: "smtp.example.test", SMTP_PORT: "587", SMTP_FROM: "noreply@example.test", SMTP_SECURE: "maybe" }),
    null,
  );

  const cfg = getSmtpConfig({
    SMTP_HOST: "smtp.example.test",
    SMTP_PORT: "465",
    SMTP_FROM: "noreply@example.test",
  });
  assert.equal(cfg.secure, true);
  assert.equal(cfg.auth, undefined);

  const unconfigured = await sendInquiryReply({
    to: "user@example.test",
    subject: "Re: Hello",
    text: "Reply",
    env: {},
  });
  assert.equal(unconfigured.ok, false);
  assert.match(unconfigured.error, /not configured/i);

  assert.match(
    sanitizeEmailError(new Error("Invalid auth password secret")),
    /rejected the configured credentials/i,
  );
  assert.match(
    sanitizeEmailError(new Error("connect ECONNREFUSED 127.0.0.1:587")),
    /could not be reached/i,
  );
});
