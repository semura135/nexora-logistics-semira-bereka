import nodemailer from "nodemailer";

export function getSmtpConfig(env = process.env) {
  const host = env.SMTP_HOST?.trim() || "";
  const from = env.SMTP_FROM?.trim() || "";
  const port = Number(env.SMTP_PORT);
  const user = env.SMTP_USER?.trim() || "";
  const pass = env.SMTP_PASS ?? "";
  const secureSetting = env.SMTP_SECURE?.trim().toLowerCase();

  if (!host || !from || !Number.isInteger(port) || port < 1 || port > 65535) {
    return null;
  }

  if ((user && !pass) || (!user && pass)) {
    return null;
  }

  let secure = port === 465;

  if (secureSetting === "true") {
    secure = true;
  } else if (secureSetting === "false") {
    secure = false;
  } else if (secureSetting) {
    return null;
  }

  return {
    host,
    port,
    secure,
    from,
    auth: user ? { user, pass } : undefined,
  };
}

export function sanitizeEmailError(error) {
  const raw = String(error?.message || "");

  if (/password|passwd|secret|credential|auth/i.test(raw)) {
    return "The email server rejected the configured credentials.";
  }

  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|ECONNECTION|certificate|socket/i.test(raw)) {
    return "The email server could not be reached.";
  }

  return "The email could not be sent.";
}

export async function sendInquiryReply({ to, subject, text, env = process.env }) {
  const config = getSmtpConfig(env);

  if (!config) {
    return {
      ok: false,
      error:
        "Email delivery is not configured. Set SMTP_HOST, SMTP_PORT, and SMTP_FROM on the server.",
    };
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
  });

  try {
    await transporter.sendMail({
      from: config.from,
      to,
      subject,
      text,
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: sanitizeEmailError(error) };
  }
}
