const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Income = require('../models/Income');
const { uploadImageIfDataUri } = require('../config/cloudinary');

// @desc    Get all students with filter, search & pagination
// @route   GET /api/students
// @access  Private
exports.getStudents = async (req, res, next) => {
  try {
    const {
      search,
      classId,
      divisionId,
      academicYear,
      status,
      page = 1,
      limit = 50,
      sortBy = 'rollNo',
      sortOrder = 'asc',
    } = req.query;

    const query = {};

    if (status) query.status = status;
    if (academicYear) query.academicYear = academicYear;
    if (classId) query.classId = classId;
    if (divisionId) query.divisionId = divisionId;

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { admissionNo: searchRegex },
        { parentPhone: searchRegex },
        { rollNo: searchRegex },
        { fatherName: searchRegex },
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const total = await Student.countDocuments(query);
    const students = await Student.find(query)
      .populate('classId', 'name order')
      .populate('divisionId', 'name roomNumber')
      .sort(sortOptions)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      success: true,
      data: students,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single student profile with attendance & fee summary
// @route   GET /api/students/:id
// @access  Private
exports.getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('classId', 'name')
      .populate('divisionId', 'name roomNumber');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Aggregate attendance summary for this student
    const attendanceRecords = await Attendance.find({
      'records.studentId': student._id,
    }).sort({ date: -1 });

    let present = 0;
    let absent = 0;
    let late = 0;
    let leave = 0;
    const history = [];

    attendanceRecords.forEach((att) => {
      const rec = att.records.find((r) => r.studentId.toString() === student._id.toString());
      if (rec) {
        if (rec.status === 'Present') present++;
        else if (rec.status === 'Absent') absent++;
        else if (rec.status === 'Late') late++;
        else if (rec.status === 'Leave') leave++;

        history.push({
          date: att.date,
          status: rec.status,
          reason: rec.reason || '',
        });
      }
    });

    const totalDays = present + absent + late + leave;
    const attendanceRate = totalDays > 0 ? Math.round(((present + late * 0.5) / totalDays) * 100) : 100;

    // Recent Fee payments linked to student
    const feeRecords = await Income.find({
      $or: [
        { studentId: student._id },
        { receivedFrom: new RegExp(student.name, 'i') },
      ],
    }).sort({ date: -1 }).limit(10);

    res.json({
      success: true,
      data: {
        student,
        attendanceStats: {
          totalDays,
          present,
          absent,
          late,
          leave,
          attendanceRate,
        },
        recentAttendance: history.slice(0, 15),
        feeRecords,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new student
// @route   POST /api/students
// @access  Private
exports.createStudent = async (req, res, next) => {
  try {
    const {
      admissionNo,
      name,
      photo,
      gender,
      dob,
      placeOfBirth,
      nationality,
      dobProof,
      aadharNumber,
      religion,
      caste,
      category,
      identificationMarks,
      bloodGroup,
      admissionDate,
      academicYear,
      classId,
      divisionId,
      rollNo,
      previousSchool,
      lastSchoolPlace,
      lastClassAttended,
      lastYearOfStudy,
      tcNumberAndDate,
      course,
      fatherName,
      fatherOccupation,
      fatherMobile,
      motherName,
      motherOccupation,
      motherEmail,
      motherMobile,
      guardianName,
      parentPhone,
      altPhone,
      email,
      address,
      permanentAddress,
      sameAsPermanentAddress,
      communicationAddress,
      selectedFees,
      status,
      notes,
    } = req.body;

    // Generate admission number if not provided
    let finalAdmNo = admissionNo;
    if (!finalAdmNo) {
      const count = await Student.countDocuments();
      finalAdmNo = `ADM-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    }

    const exists = await Student.findOne({ admissionNo: finalAdmNo.trim() });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Student with this Admission Number already exists' });
    }

    const resolvedParentPhone = (parentPhone || fatherMobile || motherMobile || '').trim();
    const resolvedPhoto = await uploadImageIfDataUri(photo, 'school_erp/students');

    const newStudent = await Student.create({
      admissionNo: finalAdmNo.trim(),
      name: name.trim(),
      photo: resolvedPhoto,
      gender: gender || 'Male',
      dob: dob ? new Date(dob) : new Date('2015-01-01'),
      placeOfBirth: placeOfBirth || '',
      nationality: nationality || 'Indian',
      dobProof: dobProof || '',
      aadharNumber: aadharNumber || '',
      religion: religion || '',
      caste: caste || '',
      category: category || '',
      identificationMarks: identificationMarks || '',
      bloodGroup: bloodGroup || 'A+',
      admissionDate: admissionDate ? new Date(admissionDate) : new Date(),
      academicYear: academicYear || '2026-2027',
      classId,
      divisionId,
      rollNo: rollNo ? String(rollNo).trim() : '1',
      previousSchool: previousSchool || '',
      lastSchoolPlace: lastSchoolPlace || '',
      lastClassAttended: lastClassAttended || '',
      lastYearOfStudy: lastYearOfStudy || '',
      tcNumberAndDate: tcNumberAndDate || '',
      course: course || 'General',
      fatherName: fatherName || '',
      fatherOccupation: fatherOccupation || '',
      fatherMobile: fatherMobile || '',
      motherName: motherName || '',
      motherOccupation: motherOccupation || '',
      motherEmail: motherEmail || '',
      motherMobile: motherMobile || '',
      guardianName: guardianName || '',
      parentPhone: resolvedParentPhone,
      altPhone: altPhone || motherMobile || '',
      email: email || motherEmail || '',
      address: address || '',
      permanentAddress: permanentAddress || {},
      sameAsPermanentAddress: sameAsPermanentAddress !== undefined ? sameAsPermanentAddress : true,
      communicationAddress: communicationAddress || {},
      selectedFees: Array.isArray(selectedFees) ? selectedFees : [],
      status: status || 'active',
      notes: notes || '',
    });

    const populated = await Student.findById(newStudent._id)
      .populate('classId', 'name')
      .populate('divisionId', 'name');

    res.status(201).json({ success: true, message: 'Student registered successfully', data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private
exports.updateStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const fields = [
      'name', 'photo', 'gender', 'dob', 'placeOfBirth', 'nationality',
      'dobProof', 'aadharNumber', 'religion', 'caste', 'category',
      'identificationMarks', 'bloodGroup', 'admissionDate',
      'academicYear', 'classId', 'divisionId', 'rollNo', 'previousSchool',
      'lastSchoolPlace', 'lastClassAttended', 'lastYearOfStudy', 'tcNumberAndDate',
      'course', 'fatherName', 'fatherOccupation', 'fatherMobile',
      'motherName', 'motherOccupation', 'motherEmail', 'motherMobile',
      'guardianName', 'parentPhone', 'altPhone', 'email', 'address',
      'permanentAddress', 'sameAsPermanentAddress', 'communicationAddress',
      'selectedFees', 'status', 'notes'
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        student[field] = req.body[field];
      }
    });

    if (req.body.photo !== undefined) {
      student.photo = await uploadImageIfDataUri(req.body.photo, 'school_erp/students');
    }

    if (req.body.admissionNo && req.body.admissionNo !== student.admissionNo) {
      const exists = await Student.findOne({ admissionNo: req.body.admissionNo, _id: { $ne: student._id } });
      if (exists) return res.status(400).json({ success: false, message: 'Admission number already used by another student' });
      student.admissionNo = req.body.admissionNo;
    }

    await student.save();

    const updated = await Student.findById(student._id)
      .populate('classId', 'name')
      .populate('divisionId', 'name');

    res.json({ success: true, message: 'Student updated successfully', data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private
exports.deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    next(error);
  }
};
