import express from "express";
import multer from "multer";
import {
  downloadInquiryAttachment,
  getInquiry,
  listInquiries,
  markInquiryRead,
  replyToInquiry,
  submitContact,
} from "../controllers/contactController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import contactLimiter from "../middleware/contactLimiter.js";
import { extensionOf, MAX_CV_BYTES } from "../lib/contactAttachments.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_CV_BYTES,
    files: 1,
    fields: 16,
    fieldSize: 12 * 1024,
  },
  fileFilter(req, file, callback) {
    if (![".pdf", ".doc", ".docx"].includes(extensionOf(file.originalname))) {
      callback(
        Object.assign(new Error("CV files must be a PDF, DOC, or DOCX document."), {
          status: 400,
        }),
      );
      return;
    }

    callback(null, true);
  },
});

function acceptOptionalCv(req, res, next) {
  upload.single("cv")(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "CV files must be 2 MB or smaller."
          : "The uploaded file could not be accepted.";

      res.status(400).json({
        success: false,
        message,
      });
      return;
    }

    if (error.status === 400) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    next(error);
  });
}

const publicRouter = express.Router();
publicRouter.post("/", contactLimiter, acceptOptionalCv, submitContact);

const adminRouter = express.Router();
adminRouter.use(authMiddleware, authorizeRoles("admin"));
adminRouter.get("/", listInquiries);
adminRouter.get("/:id/attachment", downloadInquiryAttachment);
adminRouter.get("/:id", getInquiry);
adminRouter.post("/:id/read", markInquiryRead);
adminRouter.post("/:id/replies", replyToInquiry);

export { publicRouter, adminRouter };
