import fs from "node:fs/promises";
import pool from "../config/db.js";
import {
  INQUIRY_CATEGORIES,
  INQUIRY_STATUSES,
  categoryLabel,
  validateInquiry,
  validateReply,
} from "../lib/contactInquiry.js";
import {
  MAX_CV_BYTES,
  attachmentPath,
  detectCvType,
  removeCv,
  sanitizeOriginalName,
  saveCv,
} from "../lib/contactAttachments.js";
import { sendInquiryReply } from "../lib/emailService.js";

const PUBLIC_SUCCESS = {
  success: true,
  message:
    "Your message has been sent. We will review it and reply by email when a response is needed.",
};

function inquiryFromRow(row, { includeMessage = false, replies } = {}) {
  const inquiry = {
    id: row.id,
    category: row.category,
    full_name: row.full_name,
    email: row.email,
    phone: row.phone,
    subject: row.subject,
    status: row.status,
    position_title: row.position_title,
    experience_years: row.experience_years,
    license_no: row.license_no,
    location: row.location,
    has_attachment: Boolean(row.cv_stored_name),
    cv_original_name: row.cv_original_name,
    created_at: row.created_at,
    read_at: row.read_at,
    read_by_name: row.read_by_name || null,
  };

  if (includeMessage) {
    inquiry.message = row.message;
  }

  if (replies) {
    inquiry.replies = replies;
  }

  return inquiry;
}

async function loadReplies(messageId) {
  const result = await pool.query(
    `SELECT
        r.id,
        r.body,
        r.delivery_status,
        r.error_message,
        r.created_at,
        u.full_name AS sent_by_name
     FROM contact_replies r
     JOIN users u ON u.id = r.sent_by
     WHERE r.message_id = $1
     ORDER BY r.created_at ASC, r.id ASC`,
    [messageId],
  );

  return result.rows;
}

export const submitContact = async (req, res, next) => {
  let storedName = null;

  try {
    const validation = validateInquiry(req.body);

    if (!validation.ok) {
      return res.status(400).json({
        success: false,
        message: validation.message,
        errors: validation.errors,
      });
    }

    if (validation.spam) {
      return res.status(201).json(PUBLIC_SUCCESS);
    }

    const inquiry = validation.value;
    let attachment = null;

    if (req.file && inquiry.category !== "driver_job_application") {
      return res.status(400).json({
        success: false,
        message: "CV attachments are only accepted for driver job applications.",
      });
    }

    if (req.file) {
      if (req.file.size <= 0 || req.file.size > MAX_CV_BYTES) {
        return res.status(400).json({
          success: false,
          message: "CV files must be 2 MB or smaller.",
        });
      }

      const detected = detectCvType(req.file.buffer, req.file.originalname);

      if (!detected.ok) {
        return res.status(400).json({
          success: false,
          message: detected.message,
        });
      }

      storedName = await saveCv(req.file.buffer, detected.extension);
      attachment = {
        originalName: sanitizeOriginalName(req.file.originalname),
        storedName,
        mimeType: detected.mimeType,
        size: req.file.size,
      };
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO contact_messages (
            category,
            full_name,
            email,
            phone,
            subject,
            message,
            position_title,
            experience_years,
            license_no,
            location,
            cv_original_name,
            cv_stored_name,
            cv_mime_type,
            cv_size_bytes
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          inquiry.category,
          inquiry.full_name,
          inquiry.email,
          inquiry.phone,
          inquiry.subject,
          inquiry.message,
          inquiry.position_title,
          inquiry.experience_years,
          inquiry.license_no,
          inquiry.location,
          attachment?.originalName || null,
          attachment?.storedName || null,
          attachment?.mimeType || null,
          attachment?.size || null,
        ],
      );
      await client.query("COMMIT");
      storedName = null;
    } catch (error) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Preserve the original database error.
      }
      throw error;
    } finally {
      client.release();
    }

    return res.status(201).json(PUBLIC_SUCCESS);
  } catch (error) {
    if (storedName) {
      await removeCv(storedName);
    }
    return next(error);
  }
};

export const listInquiries = async (req, res, next) => {
  try {
    const category =
      typeof req.query.category === "string" ? req.query.category : "";
    const status = typeof req.query.status === "string" ? req.query.status : "";

    if (
      category &&
      !INQUIRY_CATEGORIES.some((item) => item.value === category)
    ) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid inquiry category.",
      });
    }

    if (status && !INQUIRY_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid inquiry status.",
      });
    }

    const filters = [category || null, status || null];
    const where = `
      WHERE ($1::varchar IS NULL OR category = $1)
        AND ($2::varchar IS NULL OR status = $2)
    `;
    const totalResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM contact_messages ${where}`,
      filters,
    );
    const result = await pool.query(
      `SELECT
          m.id,
          m.category,
          m.full_name,
          m.email,
          m.phone,
          m.subject,
          m.status,
          m.position_title,
          m.experience_years,
          m.license_no,
          m.location,
          m.cv_original_name,
          m.cv_stored_name,
          m.created_at,
          m.read_at,
          u.full_name AS read_by_name
       FROM contact_messages m
       LEFT JOIN users u ON u.id = m.read_by
       ${where}
       ORDER BY m.created_at DESC, m.id DESC
       LIMIT 200`,
      filters,
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      total: totalResult.rows[0].total,
      inquiries: result.rows.map((row) => inquiryFromRow(row)),
    });
  } catch (error) {
    return next(error);
  }
};

export const getInquiry = async (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid inquiry ID.",
    });
  }

  try {
    const result = await pool.query(
      `SELECT
          m.*,
          u.full_name AS read_by_name
       FROM contact_messages m
       LEFT JOIN users u ON u.id = m.read_by
       WHERE m.id = $1`,
      [id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      inquiry: inquiryFromRow(result.rows[0], {
        includeMessage: true,
        replies: await loadReplies(id),
      }),
    });
  } catch (error) {
    return next(error);
  }
};

export const markInquiryRead = async (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid inquiry ID.",
    });
  }

  try {
    const updated = await pool.query(
      `UPDATE contact_messages
       SET status = 'read',
           read_at = NOW(),
           read_by = $2
       WHERE id = $1
         AND status = 'new'
       RETURNING id`,
      [id, req.user.id],
    );

    if (updated.rowCount === 0) {
      const existing = await pool.query(
        "SELECT id, status FROM contact_messages WHERE id = $1",
        [id],
      );

      if (existing.rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: "Inquiry not found.",
        });
      }
    }

    const result = await pool.query(
      `SELECT m.*, u.full_name AS read_by_name
       FROM contact_messages m
       LEFT JOIN users u ON u.id = m.read_by
       WHERE m.id = $1`,
      [id],
    );

    return res.status(200).json({
      success: true,
      message: "Inquiry marked as read.",
      inquiry: inquiryFromRow(result.rows[0], {
        includeMessage: true,
        replies: await loadReplies(id),
      }),
    });
  } catch (error) {
    return next(error);
  }
};

export const downloadInquiryAttachment = async (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid inquiry ID.",
    });
  }

  try {
    const result = await pool.query(
      `SELECT cv_original_name, cv_stored_name, cv_mime_type
       FROM contact_messages
       WHERE id = $1`,
      [id],
    );
    const row = result.rows[0];

    if (!row) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found.",
      });
    }

    const filePath = row.cv_stored_name
      ? attachmentPath(row.cv_stored_name)
      : null;

    if (!filePath) {
      return res.status(404).json({
        success: false,
        message: "This inquiry has no attachment.",
      });
    }

    let contents;

    try {
      contents = await fs.readFile(filePath);
    } catch (error) {
      if (error.code === "ENOENT") {
        return res.status(404).json({
          success: false,
          message: "The attachment is no longer available.",
        });
      }
      throw error;
    }

    const filename = sanitizeOriginalName(row.cv_original_name).replace(/"/g, "");
    res.setHeader("Content-Type", row.cv_mime_type);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`,
    );
    return res.status(200).send(contents);
  } catch (error) {
    return next(error);
  }
};

export const replyToInquiry = async (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid inquiry ID.",
    });
  }

  const validation = validateReply(req.body);

  if (!validation.ok) {
    return res.status(400).json({
      success: false,
      message: validation.message,
      errors: validation.errors,
    });
  }

  try {
    const existing = await pool.query(
      `SELECT id, email, subject, category
       FROM contact_messages
       WHERE id = $1`,
      [id],
    );
    const inquiry = existing.rows[0];

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found.",
      });
    }

    const replyText = validation.value;
    const delivery = await sendInquiryReply({
      to: inquiry.email,
      subject: `Re: ${inquiry.subject}`,
      text:
        `${replyText}\n\n` +
        "---\n" +
        "Nexora Logistics\n" +
        `This is a reply to your ${categoryLabel(inquiry.category)}: ${inquiry.subject}\n`,
    });

    const client = await pool.connect();
    let savedReply;

    try {
      await client.query("BEGIN");
      const inserted = await client.query(
        `INSERT INTO contact_replies (
            message_id,
            body,
            sent_by,
            delivery_status,
            error_message
         )
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, body, delivery_status, error_message, created_at`,
        [
          id,
          replyText,
          req.user.id,
          delivery.ok ? "sent" : "failed",
          delivery.ok ? null : delivery.error,
        ],
      );
      savedReply = inserted.rows[0];

      if (delivery.ok) {
        await client.query(
          `UPDATE contact_messages
           SET status = 'replied',
               read_at = COALESCE(read_at, NOW()),
               read_by = COALESCE(read_by, $2)
           WHERE id = $1`,
          [id, req.user.id],
        );
      }

      await client.query("COMMIT");
    } catch (error) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Preserve the original database error.
      }
      throw error;
    } finally {
      client.release();
    }

    const refreshed = await pool.query(
      `SELECT m.*, u.full_name AS read_by_name
       FROM contact_messages m
       LEFT JOIN users u ON u.id = m.read_by
       WHERE m.id = $1`,
      [id],
    );

    return res.status(delivery.ok ? 201 : 502).json({
      success: delivery.ok,
      message: delivery.ok
        ? "Reply sent."
        : delivery.error,
      reply: {
        ...savedReply,
        sent_by_name: req.user.fullName,
      },
      inquiry: inquiryFromRow(refreshed.rows[0], {
        includeMessage: true,
        replies: await loadReplies(id),
      }),
    });
  } catch (error) {
    return next(error);
  }
};
