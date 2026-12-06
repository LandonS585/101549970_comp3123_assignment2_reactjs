const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const logger = require('../utils/logger');

const uploadFolder = path.join(__dirname, '..', 'uploads');

// make sure the uploads folder exists
fs.mkdirSync(uploadFolder, { recursive: true });

// only these image types are allowed
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

const extensions = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadFolder);
  },
  filename: function (req, file, cb) {
    // make a new random name, never use the original file name
    const newName = crypto.randomUUID() + extensions[file.mimetype];
    cb(null, newName);
  }
});

function fileFilter(req, file, cb) {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error('Only JPEG, PNG or WebP images are allowed');
    error.code = 'INVALID_FILE_TYPE';
    cb(error);
  }
}

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }
});

function uploadProfilePicture(req, res, next) {
  upload.single('profile_picture')(req, res, function (error) {
    if (error) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        logger.warn('Upload failed: file too large');
        return res.status(400).json({ message: 'Image is too large. Maximum size is 2 MB' });
      }
      if (error.code === 'INVALID_FILE_TYPE') {
        logger.warn('Upload failed: wrong file type');
        return res.status(400).json({ message: error.message });
      }
      logger.error('Upload error: ' + error.message);
      return res.status(400).json({ message: 'File upload failed' });
    }

    // if the request fails later, delete the file that was just saved
    res.on('finish', function () {
      if (req.file && res.statusCode >= 400) {
        fs.unlink(req.file.path, function () {});
      }
    });

    next();
  });
}

module.exports = uploadProfilePicture;