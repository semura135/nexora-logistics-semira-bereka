import assert from "node:assert/strict";
import { test } from "node:test";
import {
  INQUIRY_CATEGORIES,
  categoryLabel,
  detectCvType,
  validateInquiry,
} from "../src/lib/contactInquiry.js";

const validGeneral = {
  full_name: "Jane Example",
  email: "JANE@EXAMPLE.TEST",
  phone: "+252 63 1234567",
  subject: "Need shipping quote",
  category: "general_inquiry",
  message: "Hello, I would like more information about shipping.",
  position_title: "",
  experience_years: "",
  license_no: "",
  location: "",
  company_website: "",
};

test("exposes expected inquiry categories and labels", () => {
  assert.equal(INQUIRY_CATEGORIES.length, 7);
  assert.equal(categoryLabel("driver_job_application"), "Driver Job Application");
  assert.equal(categoryLabel("unknown_category"), "unknown_category");
});

test("validates and normalizes a general inquiry", () => {
  const result = validateInquiry(validGeneral);

  assert.equal(result.ok, true);
  assert.equal(result.spam, false);
  assert.equal(result.value.email, "jane@example.test");
  assert.equal(result.value.position_title, null);
  assert.equal(result.value.experience_years, null);
  assert.equal(result.value.license_no, null);
  assert.equal(result.value.location, null);
});

test("flags honeypot submissions as spam", () => {
  const result = validateInquiry({
    ...validGeneral,
    company_website: "https://spam.example",
  });

  assert.equal(result.ok, true);
  assert.equal(result.spam, true);
});

test("rejects header injection characters and invalid fields", () => {
  const crlf = validateInquiry({
    ...validGeneral,
    subject: "Quote\r\nBcc: evil@example.test",
  });
  assert.equal(crlf.ok, false);
  assert.match(crlf.errors.subject, /unsupported characters/i);

  const nullByte = validateInquiry({
    ...validGeneral,
    full_name: "Jane\0Doe",
  });
  assert.equal(nullByte.ok, false);
  assert.match(nullByte.errors.full_name, /unsupported characters/i);

  const shortMessage = validateInquiry({
    ...validGeneral,
    message: "Too short",
  });
  assert.equal(shortMessage.ok, false);
  assert.ok(shortMessage.errors.message);
});

test("enforces job-specific inquiry fields", () => {
  const missingLicense = validateInquiry({
    ...validGeneral,
    category: "driver_job_application",
  });
  assert.equal(missingLicense.ok, false);
  assert.ok(missingLicense.errors.license_no);

  const validDriver = validateInquiry({
    ...validGeneral,
    category: "driver_job_application",
    license_no: "LIC-12345",
    experience_years: "5",
    location: "Hargeisa",
  });
  assert.equal(validDriver.ok, true);
  assert.equal(validDriver.value.experience_years, 5);
  assert.equal(validDriver.value.license_no, "LIC-12345");

  const missingPosition = validateInquiry({
    ...validGeneral,
    category: "other_job_application",
  });
  assert.equal(missingPosition.ok, false);
  assert.ok(missingPosition.errors.position_title);

  const nonJobWithJobField = validateInquiry({
    ...validGeneral,
    location: "Addis Ababa",
  });
  assert.equal(nonJobWithJobField.ok, false);
  assert.ok(nonJobWithJobField.errors.form);
});

test("detects valid CV file signatures and rejects mismatches", () => {
  assert.equal(
    detectCvType(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]), "cv.pdf").ok,
    true,
  );
  assert.equal(
    detectCvType(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0x00]), "cv.doc").ok,
    true,
  );
  assert.equal(
    detectCvType(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14]), "cv.docx").ok,
    true,
  );
  assert.equal(
    detectCvType(new Uint8Array([0x4d, 0x5a, 0x90, 0x00]), "cv.pdf").ok,
    false,
  );
  assert.equal(
    detectCvType(new Uint8Array([0x25, 0x50, 0x44, 0x46]), "cv.exe").ok,
    false,
  );
});
