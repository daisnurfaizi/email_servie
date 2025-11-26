import multer from "multer";
import path from "path";
import config from "../config/config";
import { Request } from "express";

// Konfigurasi storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

// Filter file berdasarkan tipe
const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const ext = path.extname(file.originalname).toLowerCase().replace(".", "");

  if (config.upload.allowedFileTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `File type .${ext} not allowed. Allowed types: ${config.upload.allowedFileTypes.join(
          ", "
        )}`
      )
    );
  }
};

// Konfigurasi multer
export const upload = multer({
  storage: storage,
  limits: {
    fileSize: config.upload.maxFileSize,
  },
  fileFilter: fileFilter,
});

// Error handler untuk multer
export const handleMulterError = (err: any, req: any, res: any, next: any) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: `File size exceeds limit of ${
          config.upload.maxFileSize / 1024 / 1024
        }MB`,
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  } else if (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
  next();
};
