const express = require('express');
const router = express.Router();
const { cloudinary } = require('../config/cloudinary');
const { protect } = require('../middlewares/auth');

// @desc    Upload image (base64 data URI or URL) to Cloudinary
// @route   POST /api/upload
// @access  Private
router.post('/', protect, async (req, res, next) => {
  try {
    const { image, folder = 'school_erp' } = req.body;
    if (!image) {
      return res.status(400).json({ success: false, message: 'No image data provided' });
    }

    const result = await cloudinary.uploader.upload(image, {
      folder,
      resource_type: 'image',
    });

    res.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

