const Class = require('../models/Class');
const Division = require('../models/Division');
const Student = require('../models/Student');

// @desc    Get all classes with their divisions & student counts
// @route   GET /api/classes
// @access  Private
exports.getAllClasses = async (req, res, next) => {
  try {
    const classes = await Class.find().sort({ order: 1 });
    const divisions = await Division.find();
    
    // Group divisions by classId and get student counts
    const classData = await Promise.all(
      classes.map(async (cls) => {
        const classDivisions = divisions.filter(
          (d) => d.classId.toString() === cls._id.toString()
        );

        const divisionsWithCount = await Promise.all(
          classDivisions.map(async (div) => {
            const studentCount = await Student.countDocuments({
              classId: cls._id,
              divisionId: div._id,
              status: 'active',
            });
            return {
              ...div.toObject(),
              studentCount,
            };
          })
        );

        const totalStudents = divisionsWithCount.reduce((sum, d) => sum + d.studentCount, 0);

        return {
          ...cls.toObject(),
          divisions: divisionsWithCount,
          totalStudents,
        };
      })
    );

    res.json({ success: true, data: classData });
  } catch (error) {
    next(error);
  }
};

// @desc    Add class
// @route   POST /api/classes
// @access  Private (Admin)
exports.addClass = async (req, res, next) => {
  try {
    const { name, order, description } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Class name is required' });

    const exists = await Class.findOne({ name: name.trim() });
    if (exists) return res.status(400).json({ success: false, message: 'Class already exists' });

    const newClass = await Class.create({
      name: name.trim(),
      order: order || 0,
      description: description || '',
    });

    // Auto create Division 'A' for new class
    await Division.create({
      name: 'A',
      classId: newClass._id,
    });

    res.status(201).json({ success: true, message: 'Class created successfully', data: newClass });
  } catch (error) {
    next(error);
  }
};

// @desc    Add division to class
// @route   POST /api/classes/:classId/divisions
// @access  Private (Admin)
exports.addDivision = async (req, res, next) => {
  try {
    const { classId } = req.params;
    const { name, roomNumber, capacity } = req.body;

    if (!name) return res.status(400).json({ success: false, message: 'Division name is required (e.g. A, B, C)' });

    const cls = await Class.findById(classId);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

    const exists = await Division.findOne({ classId, name: name.trim().toUpperCase() });
    if (exists) return res.status(400).json({ success: false, message: `Division ${name.toUpperCase()} already exists in this class` });

    const division = await Division.create({
      classId,
      name: name.trim().toUpperCase(),
      roomNumber: roomNumber || '',
      capacity: capacity || 40,
    });

    res.status(201).json({ success: true, message: 'Division added successfully', data: division });
  } catch (error) {
    next(error);
  }
};

// @desc    Edit division
// @route   PUT /api/divisions/:id
// @access  Private (Admin)
exports.updateDivision = async (req, res, next) => {
  try {
    const { name, roomNumber, capacity } = req.body;
    const division = await Division.findById(req.params.id);
    if (!division) return res.status(404).json({ success: false, message: 'Division not found' });

    if (name) division.name = name.trim().toUpperCase();
    if (roomNumber !== undefined) division.roomNumber = roomNumber;
    if (capacity !== undefined) division.capacity = capacity;

    await division.save();
    res.json({ success: true, message: 'Division updated successfully', data: division });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete division
// @route   DELETE /api/divisions/:id
// @access  Private (Admin)
exports.deleteDivision = async (req, res, next) => {
  try {
    const studentCount = await Student.countDocuments({ divisionId: req.params.id });
    if (studentCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete division. It has ${studentCount} assigned students. Reassign or delete students first.`,
      });
    }

    const division = await Division.findByIdAndDelete(req.params.id);
    if (!division) return res.status(404).json({ success: false, message: 'Division not found' });

    res.json({ success: true, message: 'Division deleted successfully' });
  } catch (error) {
    next(error);
  }
};
