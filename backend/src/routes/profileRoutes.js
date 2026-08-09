import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { submitOnboarding } from '../controllers/profileController.js';
import { protect } from '../middleware/auth.js';
import HttpError from '../utils/httpError.js';
import fs from 'fs';

// Ensure uploads directory exists
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Multer configuration
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `${req.user._id}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

function checkFileType(file, cb) {
  const filetypes = /jpg|jpeg|png/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new HttpError('Images only! (jpg, jpeg, png)', 400));
  }
}

const upload = multer({
  storage,
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});

const router = Router();

// POST /api/profile/onboarding
// Protect this route, and handle up to 3 'photos' uploads
router.post('/onboarding', protect, upload.array('photos', 3), submitOnboarding);

export default router;
