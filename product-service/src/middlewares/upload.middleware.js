const multer = require('multer');
const ApiError = require('../utils/ApiError');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (req, file, cb) => {
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) {
      return cb(new ApiError(400, 'Only JPEG, PNG, WebP, and GIF images are allowed.'));
    }
    return cb(null, true);
  },
});

module.exports = upload;
