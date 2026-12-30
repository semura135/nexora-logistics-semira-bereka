export const INQUIRY_CATEGORIES = [
  { value: "general_inquiry", label: "General Inquiry" },
  { value: "shipment_inquiry", label: "Shipment Inquiry" },
  { value: "business_partnership", label: "Business Partnership" },
  { value: "driver_job_application", label: "Driver Job Application" },
  { value: "other_job_application", label: "Other Job Application" },
  { value: "technical_support", label: "Technical Support" },
  { value: "other", label: "Other" },
];

export const INQUIRY_STATUSES = ["new", "read", "replied"];

const CATEGORY_VALUES = new Set(
  INQUIRY_CATEGORIES.map((category) => category.value),
);
const JOB_CATEGORIES = new Set([
  "driver_job_application",
  "other_job_application",
]);
const ALLOWED_FIELDS = new Set([
  "full_name",
  "email",
  "phone",
  "subject",
  "message",
  "category",
  "position_title",
  "experience_years",
  "license_no",
  "location",
  "company_website",
]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9][0-9\s()-]{6,18}$/;

export function categoryLabel(value) {
  return (
    INQUIRY_CATEGORIES.find((category) => category.value === value)?.label ||
    value
  );
}

function invalid(errors) {
  const message = Object.values(errors)[0];
  return { ok: false, message, errors };
}

function cleanText(value) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed || null;
}

function hasHeaderInjection(value) {
  return /[\u0000\r\n]/.test(value);
}

function countDigits(value) {
  return (value.match(/\d/g) || []).length;
}

function parseExperience(value) {
  if (value === undefined || value === null || value === "") {
    return { ok: true, value: null };
  }

  if (typeof value === "number") {
    if (!Number.isInteger(value) || value < 0 || value > 60) {
      return { ok: false };
    }
    return { ok: true, value };
  }

  if (typeof value === "string" && /^\d{1,2}$/.test(value.trim())) {
    const years = Number(value.trim());
    if (years <= 60) {
      return { ok: true, value: years };
    }
  }

  return { ok: false };
}

export function validateInquiry(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return invalid({ form: "Submit the inquiry as a single form." });
  }

  const unknownFields = Object.keys(body).filter(
    (field) => !ALLOWED_FIELDS.has(field),
  );

  if (unknownFields.length > 0) {
    return invalid({
      form: `Unsupported field(s): ${unknownFields.join(", ")}.`,
    });
  }

  const honeypot =
    typeof body.company_website === "string" ? body.company_website.trim() : "";

  if (honeypot) {
    return { ok: true, spam: true };
  }

  if (
    body.company_website !== undefined &&
    body.company_website !== null &&
    typeof body.company_website !== "string"
  ) {
    return { ok: true, spam: true };
  }

  const errors = {};
  const fullName = cleanText(body.full_name);
  const email = cleanText(body.email)?.toLowerCase() || null;
  const phone = cleanText(body.phone);
  const subject = cleanText(body.subject);
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const category = cleanText(body.category);
  const positionTitle = cleanText(body.position_title);
  const licenseNo = cleanText(body.license_no);
  const location = cleanText(body.location);
  const experience = parseExperience(body.experience_years);

  if (!fullName || fullName.length < 2 || fullName.length > 100) {
    errors.full_name = "Full name must be between 2 and 100 characters.";
  } else if (hasHeaderInjection(fullName)) {
    errors.full_name = "Full name contains unsupported characters.";
  }

  if (
    !email ||
    email.length > 150 ||
    !EMAIL_PATTERN.test(email) ||
    hasHeaderInjection(email)
  ) {
    errors.email = "A valid email address is required.";
  }

  if (
    !phone ||
    phone.length > 20 ||
    countDigits(phone) < 7 ||
    !PHONE_PATTERN.test(phone) ||
    hasHeaderInjection(phone)
  ) {
    errors.phone = "A valid phone number is required.";
  }

  if (!subject || subject.length < 3 || subject.length > 150) {
    errors.subject = "Subject must be between 3 and 150 characters.";
  } else if (hasHeaderInjection(subject)) {
    errors.subject = "Subject contains unsupported characters.";
  }

  if (!message || message.length < 10 || message.length > 3000) {
    errors.message = "Message must be between 10 and 3000 characters.";
  } else if (message.includes("\u0000")) {
    errors.message = "Message contains unsupported characters.";
  }

  if (!category || !CATEGORY_VALUES.has(category)) {
    errors.category = "Choose a valid inquiry category.";
  }

  const isJob = JOB_CATEGORIES.has(category);

  if (!experience.ok) {
    errors.experience_years = "Years of experience must be a whole number from 0 to 60.";
  }

  if (!isJob && (positionTitle || licenseNo || location || experience.value !== null)) {
    errors.form = "Job application fields are only allowed for job applications.";
  }

  if (category === "driver_job_application") {
    if (!licenseNo || licenseNo.length < 3 || licenseNo.length > 50) {
      errors.license_no = "Driver applications require a license number.";
    } else if (hasHeaderInjection(licenseNo)) {
      errors.license_no = "License number contains unsupported characters.";
    }
  } else if (licenseNo) {
    errors.license_no = "License number is only used for driver applications.";
  }

  if (category === "other_job_application") {
    if (!positionTitle || positionTitle.length < 2 || positionTitle.length > 120) {
      errors.position_title = "Enter the position you are applying for.";
    }
  }

  if (positionTitle && (positionTitle.length > 120 || hasHeaderInjection(positionTitle))) {
    errors.position_title = "Position must be 120 characters or fewer.";
  }

  if (location && (location.length > 150 || hasHeaderInjection(location))) {
    errors.location = "Location must be 150 characters or fewer.";
  }

  if (Object.keys(errors).length > 0) {
    return invalid(errors);
  }

  return {
    ok: true,
    spam: false,
    value: {
      category,
      full_name: fullName,
      email,
      phone,
      subject,
      message,
      position_title: isJob ? positionTitle : null,
      experience_years: isJob ? experience.value : null,
      license_no: category === "driver_job_application" ? licenseNo : null,
      location: isJob ? location : null,
    },
  };
}

export function validateReply(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return invalid({ body: "Enter a reply." });
  }

  const unknownFields = Object.keys(body).filter((field) => field !== "body");

  if (unknownFields.length > 0) {
    return invalid({
      body: `Unsupported field(s): ${unknownFields.join(", ")}.`,
    });
  }

  if (typeof body.body !== "string") {
    return invalid({ body: "Enter a reply." });
  }

  const reply = body.body.trim();

  if (!reply || reply.length > 5000 || reply.includes("\u0000")) {
    return invalid({
      body: "Reply must be between 1 and 5000 characters.",
    });
  }

  return { ok: true, value: reply };
}
