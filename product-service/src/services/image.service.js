const cloudinary = require('../config/cloudinary');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');

const uploadBuffer = (buffer, folder) =>
  new Promise((resolve, reject) => {
    if (!config.CLOUDINARY_CLOUD_NAME || !config.CLOUDINARY_API_KEY || !config.CLOUDINARY_API_SECRET) {
      return reject(new ApiError(500, 'Cloudinary is not configured.'));
    }
    const stream = cloudinary.uploader.upload_stream(
      { folder: `blinkit-product/${folder}`, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(new ApiError(502, 'Image upload failed.'));
        return resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });

const uploadOptional = async (file, folder) => (file ? uploadBuffer(file.buffer, folder) : null);

module.exports = { uploadBuffer, uploadOptional };
