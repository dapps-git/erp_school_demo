const Staff = require('../models/Staff');
const Salary = require('../models/Salary');

// @desc    Get all staff with filters & search
// @route   GET /api/staff
// @access  Private
exports.getStaff = async (req, res, next) => {
  try {
    const { search, department, employmentStatus, designation } = req.query;
    const query = {};

    if (employmentStatus) query.employmentStatus = employmentStatus;
    if (department) query.department = department;
    if (designation) query.designation = designation;

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { staffId: searchRegex },
        { phone: searchRegex },
        { email: searchRegex },
        { designation: searchRegex },
      ];
    }

    const staffList = await Staff.find(query).sort({ name: 1 });
    res.json({ success: true, data: staffList });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single staff with recent salary history
// @route   GET /api/staff/:id
// @access  Private
exports.getStaffById = async (req, res, next) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff member not found' });

    const salaries = await Salary.find({ staffId: staff._id }).sort({ salaryMonth: -1 });

    res.json({
      success: true,
      data: {
        staff,
        salaries,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new staff
// @route   POST /api/staff
// @access  Private (Admin)
exports.createStaff = async (req, res, next) => {
  try {
    const {
      staffId,
      name,
      photo,
      gender,
      dob,
      phone,
      email,
      address,
      joiningDate,
      designation,
      department,
      qualification,
      employmentStatus,
      basicSalary,
      notes,
    } = req.body;

    let finalStaffId = staffId;
    if (!finalStaffId) {
      const count = await Staff.countDocuments();
      finalStaffId = `STF-${String(count + 1).padStart(3, '0')}`;
    }

    const exists = await Staff.findOne({
      $or: [{ staffId: finalStaffId.trim() }, { email: email.trim().toLowerCase() }],
    });

    if (exists) {
      return res.status(400).json({ success: false, message: 'Staff with this ID or Email already exists' });
    }

    const staff = await Staff.create({
      staffId: finalStaffId.trim(),
      name: name.trim(),
      photo: photo || '',
      gender: gender || 'Female',
      dob: dob ? new Date(dob) : undefined,
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      address: address || '',
      joiningDate: joiningDate ? new Date(joiningDate) : new Date(),
      designation: designation.trim(),
      department: department || 'Teaching',
      qualification: qualification || '',
      employmentStatus: employmentStatus || 'active',
      basicSalary: Number(basicSalary) || 0,
      notes: notes || '',
    });

    res.status(201).json({ success: true, message: 'Staff member created successfully', data: staff });
  } catch (error) {
    next(error);
  }
};

// @desc    Update staff
// @route   PUT /api/staff/:id
// @access  Private (Admin)
exports.updateStaff = async (req, res, next) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff member not found' });

    const fields = [
      'name', 'photo', 'gender', 'dob', 'phone', 'email', 'address',
      'joiningDate', 'designation', 'department', 'qualification',
      'employmentStatus', 'basicSalary', 'notes'
    ];

    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        if (f === 'email') staff.email = req.body[f].trim().toLowerCase();
        else if (f === 'basicSalary') staff.basicSalary = Number(req.body[f]);
        else staff[f] = req.body[f];
      }
    });

    await staff.save();
    res.json({ success: true, message: 'Staff member updated successfully', data: staff });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete staff
// @route   DELETE /api/staff/:id
// @access  Private (Admin)
exports.deleteStaff = async (req, res, next) => {
  try {
    const staff = await Staff.findByIdAndDelete(req.params.id);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff member not found' });

    // Also remove or keep salary logs
    res.json({ success: true, message: 'Staff member deleted successfully' });
  } catch (error) {
    next(error);
  }
};
