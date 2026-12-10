const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload a base64 data URI or remote image URL to Cloudinary.
 * If the value is already a non-data HTTP(S) URL or empty, returns it as-is.
 */
const uploadImageIfDataUri = async (imageStr, folder = 'school_erp') => {
  if (!imageStr || typeof imageStr !== 'string') return '';
  if (!imageStr.startsWith('data:image/')) return imageStr;

  const result = await cloudinary.uploader.upload(imageStr, {
    folder,
    resource_type: 'image',
  });
  return result.secure_url;
};

module.exports = {
  cloudinary,
  uploadImageIfDataUri,
};

