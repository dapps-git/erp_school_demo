const SchoolSettings = require('../models/SchoolSettings');

// @desc    Get school settings
// @route   GET /api/settings
// @access  Public / Private
exports.getSettings = async (req, res, next) => {
  try {
    let settings = await SchoolSettings.findOne();
    if (!settings) {
      settings = await SchoolSettings.create({});
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

// @desc    Update school settings
// @route   PUT /api/settings
// @access  Private (Admin)
exports.updateSettings = async (req, res, next) => {
  try {
    let settings = await SchoolSettings.findOne();
    if (!settings) {
      settings = new SchoolSettings(req.body);
    } else {
      Object.assign(settings, req.body);
    }
    await settings.save();
    res.json({ success: true, message: 'School settings updated successfully', data: settings });
  } catch (error) {
    next(error);
  }
};
