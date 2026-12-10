const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Class = require('../models/Class');
const Division = require('../models/Division');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Staff = require('../models/Staff');
const Salary = require('../models/Salary');
const Income = require('../models/Income');
const Expense = require('../models/Expense');
const SchoolSettings = require('../models/SchoolSettings');

dotenv.config();

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/school_crm';
    await mongoose.connect(mongoUri);
    console.log('[Seeder] Connected to MongoDB');

    // Clean existing collections
    await User.deleteMany({});
    await Class.deleteMany({});
    await Division.deleteMany({});
    await Student.deleteMany({});
    await Attendance.deleteMany({});
    await Staff.deleteMany({});
    await Salary.deleteMany({});
    await Income.deleteMany({});
    await Expense.deleteMany({});
    await SchoolSettings.deleteMany({});

    console.log('[Seeder] Cleared existing data');

    // 1. Create Default Admin User from env (or fallback)
    const adminEmail = (process.env.ADMIN_EMAIL || 'school@erpsolution.com').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD_HASH || 'erp@school#admin234';
    const adminUser = await User.create({
      name: 'Admin',
      email: adminEmail,
      password: adminPassword, // Stored hashed in MongoDB
      role: 'admin',
      phone: '+91 98765 43210',
      avatar: '',
    });
    console.log(`[Seeder] Admin created: ${adminEmail}`);

    // 2. Create School Settings
    await SchoolSettings.create({
      schoolName: 'Greenwood International School',
      tagline: 'Nurturing Minds, Building Future Leaders',
      affiliationNumber: 'CBSE/AFF/2026/91024',
      address: 'Plot 42, Knowledge Boulevard, Sector 18, Bangalore, KA - 560100',
      phone: '+91 80 4123 4567',
      altPhone: '+91 98765 00112',
      email: 'admin@greenwoodschool.edu',
      website: 'www.greenwoodschool.edu',
      academicYear: '2026-2027',
      currencySymbol: '₹',
      dateFormat: 'DD/MM/YYYY',
    });

    // 3. Create Classes (LKG, UKG, 1st to 10th)
    const classNames = [
      { name: 'LKG', order: 1 },
      { name: 'UKG', order: 2 },
      { name: '1st', order: 3 },
      { name: '2nd', order: 4 },
      { name: '3rd', order: 5 },
      { name: '4th', order: 6 },
      { name: '5th', order: 7 },
      { name: '6th', order: 8 },
      { name: '7th', order: 9 },
      { name: '8th', order: 10 },
      { name: '9th', order: 11 },
      { name: '10th', order: 12 },
    ];

    const createdClasses = [];
    const createdDivisions = [];

    for (const c of classNames) {
      const cls = await Class.create({
        name: c.name,
        order: c.order,
        description: `Standard ${c.name} - Academic Batch 2026-2027`,
      });
      createdClasses.push(cls);

      // Create divisions 'A' and 'B' for each class
      const divA = await Division.create({
        name: 'A',
        classId: cls._id,
        roomNumber: `Room-${100 + c.order * 2 - 1}`,
        capacity: 40,
      });
      const divB = await Division.create({
        name: 'B',
        classId: cls._id,
        roomNumber: `Room-${100 + c.order * 2}`,
        capacity: 40,
      });
      createdDivisions.push(divA, divB);
    }
    console.log(`[Seeder] Created ${createdClasses.length} Classes and ${createdDivisions.length} Divisions`);

    // 4. Create Staff Members
    const staffList = [
      {
        staffId: 'STF-001',
        name: 'Mrs. Sunita Verma',
        gender: 'Female',
        dob: new Date('1982-05-14'),
        phone: '+91 98450 11223',
        email: 'sunita.verma@greenwoodschool.edu',
        address: 'Flat 302, Palm Meadows, Bangalore',
        joiningDate: new Date('2019-06-01'),
        designation: 'Principal & Senior Educator',
        department: 'Administration',
        qualification: 'M.Ed, Ph.D in Educational Leadership',
        employmentStatus: 'active',
        basicSalary: 85000,
        photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      },
      {
        staffId: 'STF-002',
        name: 'Mr. Anand Kulkarni',
        gender: 'Male',
        dob: new Date('1986-09-22'),
        phone: '+91 98450 22334',
        email: 'anand.k@greenwoodschool.edu',
        address: '12, Sunrise Avenue, Indiranagar, Bangalore',
        joiningDate: new Date('2020-04-15'),
        designation: 'Head of Mathematics Department',
        department: 'Teaching',
        qualification: 'M.Sc Mathematics, B.Ed',
        employmentStatus: 'active',
        basicSalary: 55000,
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      },
      {
        staffId: 'STF-003',
        name: 'Ms. Priya Nambiar',
        gender: 'Female',
        dob: new Date('1990-11-08'),
        phone: '+91 98450 33445',
        email: 'priya.nambiar@greenwoodschool.edu',
        address: 'B-404, Green Glen Layout, Bellandur, Bangalore',
        joiningDate: new Date('2021-07-10'),
        designation: 'Senior Science Teacher (Physics & Chem)',
        department: 'Teaching',
        qualification: 'M.Sc Physics, B.Ed',
        employmentStatus: 'active',
        basicSalary: 48000,
        photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      },
      {
        staffId: 'STF-004',
        name: 'Mr. David Fernandez',
        gender: 'Male',
        dob: new Date('1988-03-17'),
        phone: '+91 98450 44556',
        email: 'david.f@greenwoodschool.edu',
        address: '77, Richmond Town, Bangalore',
        joiningDate: new Date('2021-02-01'),
        designation: 'English Language & Literature Teacher',
        department: 'Teaching',
        qualification: 'M.A English, Cambridge CELTA',
        employmentStatus: 'active',
        basicSalary: 46000,
        photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      },
      {
        staffId: 'STF-005',
        name: 'Mrs. Kavita Rathi',
        gender: 'Female',
        dob: new Date('1989-12-03'),
        phone: '+91 98450 55667',
        email: 'kavita.rathi@greenwoodschool.edu',
        address: '108, Koramangala 4th Block, Bangalore',
        joiningDate: new Date('2022-01-15'),
        designation: 'Head Accountant & Finance Manager',
        department: 'Finance',
        qualification: 'M.Com, Chartered Accountant Inter',
        employmentStatus: 'active',
        basicSalary: 52000,
        photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      },
      {
        staffId: 'STF-006',
        name: 'Mr. Ramesh Babu',
        gender: 'Male',
        dob: new Date('1984-08-30'),
        phone: '+91 98450 66778',
        email: 'ramesh.babu@greenwoodschool.edu',
        address: '22, HSR Layout Sector 2, Bangalore',
        joiningDate: new Date('2020-10-01'),
        designation: 'Computer Science & Robotics Instructor',
        department: 'Teaching',
        qualification: 'MCA, B.Sc Computer Science',
        employmentStatus: 'active',
        basicSalary: 45000,
        photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
      },
      {
        staffId: 'STF-007',
        name: 'Mrs. Deepa Hegde',
        gender: 'Female',
        dob: new Date('1992-04-18'),
        phone: '+91 98450 77889',
        email: 'deepa.hegde@greenwoodschool.edu',
        address: '45, Malleshwaram 15th Cross, Bangalore',
        joiningDate: new Date('2023-06-01'),
        designation: 'Primary Section Coordinator',
        department: 'Teaching',
        qualification: 'B.A, Montessori Certified Diploma',
        employmentStatus: 'active',
        basicSalary: 40000,
        photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      },
      {
        staffId: 'STF-008',
        name: 'Mr. Suresh Kumar',
        gender: 'Male',
        dob: new Date('1980-02-14'),
        phone: '+91 98450 88990',
        email: 'suresh.admin@greenwoodschool.edu',
        address: '14, Jayanagar 7th Block, Bangalore',
        joiningDate: new Date('2019-03-01'),
        designation: 'Office Admin & Transport In-Charge',
        department: 'Administration',
        qualification: 'B.Com, Logistics Diploma',
        employmentStatus: 'active',
        basicSalary: 35000,
        photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      },
    ];

    const createdStaff = await Staff.insertMany(staffList);
    console.log(`[Seeder] Created ${createdStaff.length} Staff members`);

    // 5. Create Students across Classes
    const sampleStudents = [
      // 10th Class - Div A
      { name: 'Aarav Sharma', gender: 'Male', rollNo: '01', className: '10th', divName: 'A', father: 'Vikram Sharma', mother: 'Meera Sharma', phone: '+91 98801 10001', dob: '2011-04-12', bg: 'O+' },
      { name: 'Ananya Iyer', gender: 'Female', rollNo: '02', className: '10th', divName: 'A', father: 'Srinivasan Iyer', mother: 'Lakshmi Iyer', phone: '+91 98801 10002', dob: '2011-06-25', bg: 'A+' },
      { name: 'Rohan Gupta', gender: 'Male', rollNo: '03', className: '10th', divName: 'A', father: 'Rajeev Gupta', mother: 'Anita Gupta', phone: '+91 98801 10003', dob: '2011-02-18', bg: 'B+' },
      { name: 'Diya Patel', gender: 'Female', rollNo: '04', className: '10th', divName: 'A', father: 'Bhavesh Patel', mother: 'Nisha Patel', phone: '+91 98801 10004', dob: '2011-08-30', bg: 'AB+' },
      { name: 'Aditya Reddy', gender: 'Male', rollNo: '05', className: '10th', divName: 'A', father: 'Chandra Reddy', mother: 'Radha Reddy', phone: '+91 98801 10005', dob: '2011-01-09', bg: 'O-' },
      
      // 10th Class - Div B
      { name: 'Kavya Nair', gender: 'Female', rollNo: '01', className: '10th', divName: 'B', father: 'Manoj Nair', mother: 'Shalini Nair', phone: '+91 98801 10006', dob: '2011-05-15', bg: 'B+' },
      { name: 'Kabir Mehta', gender: 'Male', rollNo: '02', className: '10th', divName: 'B', father: 'Gautam Mehta', mother: 'Pooja Mehta', phone: '+91 98801 10007', dob: '2011-07-21', bg: 'A+' },
      { name: 'Tanvi Deshmukh', gender: 'Female', rollNo: '03', className: '10th', divName: 'B', father: 'Prashant Deshmukh', mother: 'Swati Deshmukh', phone: '+91 98801 10008', dob: '2011-09-11', bg: 'O+' },

      // 9th Class - Div A
      { name: 'Arjun Das', gender: 'Male', rollNo: '01', className: '9th', divName: 'A', father: 'Subhash Das', mother: 'Debolina Das', phone: '+91 98801 20001', dob: '2012-03-14', bg: 'A+' },
      { name: 'Sanya Malhotra', gender: 'Female', rollNo: '02', className: '9th', divName: 'A', father: 'Rakesh Malhotra', mother: 'Kiran Malhotra', phone: '+91 98801 20002', dob: '2012-10-05', bg: 'B+' },
      { name: 'Vihaan Rao', gender: 'Male', rollNo: '03', className: '9th', divName: 'A', father: 'Kiran Rao', mother: 'Suniti Rao', phone: '+91 98801 20003', dob: '2012-12-19', bg: 'O+' },

      // 8th Class - Div A
      { name: 'Ishaan Joshi', gender: 'Male', rollNo: '01', className: '8th', divName: 'A', father: 'Hemant Joshi', mother: 'Vidya Joshi', phone: '+91 98801 30001', dob: '2013-02-28', bg: 'AB+' },
      { name: 'Meera Menon', gender: 'Female', rollNo: '02', className: '8th', divName: 'A', father: 'Venugopal Menon', mother: 'Girija Menon', phone: '+91 98801 30002', dob: '2013-06-16', bg: 'A+' },
      
      // 5th Class - Div A
      { name: 'Reyansh Singhal', gender: 'Male', rollNo: '01', className: '5th', divName: 'A', father: 'Amit Singhal', mother: 'Neha Singhal', phone: '+91 98801 40001', dob: '2016-01-14', bg: 'O+' },
      { name: 'Avni Agarwal', gender: 'Female', rollNo: '02', className: '5th', divName: 'A', father: 'Sanjay Agarwal', mother: 'Preeti Agarwal', phone: '+91 98801 40002', dob: '2016-04-20', bg: 'B+' },

      // 1st Class - Div A
      { name: 'Dhruv Kapoor', gender: 'Male', rollNo: '01', className: '1st', divName: 'A', father: 'Varun Kapoor', mother: 'Natasha Kapoor', phone: '+91 98801 50001', dob: '2020-07-08', bg: 'O+' },
      { name: 'Myra Bhatia', gender: 'Female', rollNo: '02', className: '1st', divName: 'A', father: 'Tarun Bhatia', mother: 'Ritu Bhatia', phone: '+91 98801 50002', dob: '2020-09-12', bg: 'A+' },

      // UKG - Div A
      { name: 'Advik Pillai', gender: 'Male', rollNo: '01', className: 'UKG', divName: 'A', father: 'Mahesh Pillai', mother: 'Deepika Pillai', phone: '+91 98801 60001', dob: '2021-03-10', bg: 'B+' },
      { name: 'Sara Khan', gender: 'Female', rollNo: '02', className: 'UKG', divName: 'A', father: 'Imran Khan', mother: 'Zoya Khan', phone: '+91 98801 60002', dob: '2021-08-04', bg: 'AB+' },

      // LKG - Div A & B
      { name: 'Ayaan Siddiqui', gender: 'Male', rollNo: '01', className: 'LKG', divName: 'A', father: 'Farhan Siddiqui', mother: 'Alia Siddiqui', phone: '+91 98801 70001', dob: '2022-02-14', bg: 'A+' },
      { name: 'Tara Sen', gender: 'Female', rollNo: '02', className: 'LKG', divName: 'A', father: 'Abhishek Sen', mother: 'Payal Sen', phone: '+91 98801 70002', dob: '2022-05-22', bg: 'O+' },
      { name: 'Yuvan Roy', gender: 'Male', rollNo: '01', className: 'LKG', divName: 'B', father: 'Debanjan Roy', mother: 'Shreya Roy', phone: '+91 98801 70003', dob: '2022-01-30', bg: 'B+' },
    ];

    const studentDocs = [];
    let admCounter = 1001;

    for (const s of sampleStudents) {
      const cls = createdClasses.find((c) => c.name === s.className);
      const div = createdDivisions.find((d) => d.classId.toString() === cls._id.toString() && d.name === s.divName);

      const student = await Student.create({
        admissionNo: `ADM-2026-${admCounter++}`,
        name: s.name,
        photo: s.gender === 'Male' 
          ? 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        gender: s.gender,
        dob: new Date(s.dob),
        bloodGroup: s.bg,
        admissionDate: new Date('2026-04-01'),
        academicYear: '2026-2027',
        classId: cls._id,
        divisionId: div._id,
        rollNo: s.rollNo,
        previousSchool: 'National Public Primary School',
        fatherName: s.father,
        motherName: s.mother,
        parentPhone: s.phone,
        email: `${s.name.toLowerCase().replace(/\s+/g, '.')}@gmail.com`,
        address: '45, Greenwood Enclave, Outer Ring Road, Bangalore',
        status: 'active',
        notes: 'Active participant in inter-school science and arts competitions.',
      });
      studentDocs.push(student);
    }
    console.log(`[Seeder] Created ${studentDocs.length} Sample Students`);

    // 6. Record Attendance for today and past 3 days for 10th-A
    const cls10th = createdClasses.find((c) => c.name === '10th');
    const div10thA = createdDivisions.find((d) => d.classId.toString() === cls10th._id.toString() && d.name === 'A');
    const students10thA = studentDocs.filter((s) => s.classId.toString() === cls10th._id.toString() && s.divisionId.toString() === div10thA._id.toString());

    const dates = [
      new Date().toISOString().split('T')[0],
      new Date(Date.now() - 86400000).toISOString().split('T')[0],
      new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
      new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
    ];

    for (let idx = 0; idx < dates.length; idx++) {
      const dStr = dates[idx];
      const records = students10thA.map((st, i) => {
        let status = 'Present';
        let reason = '';
        if (i === 1 && idx === 0) {
          status = 'Absent';
          reason = 'Viral Fever';
        } else if (i === 3 && idx === 1) {
          status = 'Leave';
          reason = 'Family function';
        } else if (i === 4 && idx === 2) {
          status = 'Late';
          reason = 'Traffic delay';
        }
        return {
          studentId: st._id,
          status,
          reason,
        };
      });

      await Attendance.create({
        date: dStr,
        academicYear: '2026-2027',
        classId: cls10th._id,
        divisionId: div10thA._id,
        records,
        markedBy: adminUser._id,
      });
    }
    console.log('[Seeder] Attendance logs seeded');

    // 7. Seed Salary Payments for last 2 months
    const currentMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
    const lastMonth = `${new Date().getFullYear()}-${String(new Date().getMonth()).padStart(2, '0')}`;

    for (const st of createdStaff) {
      // Last month
      await Salary.create({
        staffId: st._id,
        salaryMonth: lastMonth,
        basicSalary: st.basicSalary,
        bonus: 2000,
        deduction: 500,
        otherAmount: 0,
        netSalary: st.basicSalary + 2000 - 500,
        paymentDate: new Date(Date.now() - 30 * 86400000),
        paymentMethod: 'Bank',
        paymentStatus: 'Paid',
        transactionRef: `TXN-NEFT-${Math.floor(100000 + Math.random() * 900000)}`,
        notes: 'Monthly salary transferred successfully via NEFT',
      });

      // Current month
      await Salary.create({
        staffId: st._id,
        salaryMonth: currentMonth,
        basicSalary: st.basicSalary,
        bonus: 1500,
        deduction: 0,
        otherAmount: 500,
        netSalary: st.basicSalary + 1500 + 500,
        paymentDate: new Date(),
        paymentMethod: 'Bank',
        paymentStatus: 'Paid',
        transactionRef: `TXN-NEFT-${Math.floor(100000 + Math.random() * 900000)}`,
        notes: 'Disbursed on 1st of month',
      });
    }
    console.log('[Seeder] Salary records seeded');

    // 8. Seed School Incomes
    const incomeItems = [
      { title: 'Term 1 Tuition Fee - Grade 10 Batch', category: 'Tuition Fee', amount: 350000, paymentMethod: 'Online / UPI', receivedFrom: 'Class 10 Parents Batch', receiptNo: 'REC-2026-001' },
      { title: 'New Admission Fee & Registration', category: 'Admission Fee', amount: 180000, paymentMethod: 'Bank', receivedFrom: 'Grade 1 & LKG Admissions', receiptNo: 'REC-2026-002' },
      { title: 'Term 1 Transport & Bus Fee', category: 'Transport Fee', amount: 95000, paymentMethod: 'Online / UPI', receivedFrom: 'Bus Route 1-6 Parents', receiptNo: 'REC-2026-003' },
      { title: 'Annual Book Set & Uniform Sales', category: 'Books', amount: 120000, paymentMethod: 'Cash', receivedFrom: 'School Bookstore Counters', receiptNo: 'REC-2026-004' },
      { title: 'Mid-Term Examination & Lab Assessment Fee', category: 'Exam Fee', amount: 45000, paymentMethod: 'Online / UPI', receivedFrom: 'Senior Students (8th-10th)', receiptNo: 'REC-2026-005' },
      { title: 'Alumni & Education Trust Contribution', category: 'Donation', amount: 75000, paymentMethod: 'Bank', receivedFrom: 'Greenwood Trust Fund', receiptNo: 'REC-2026-006' },
    ];

    for (const inc of incomeItems) {
      await Income.create({
        ...inc,
        date: new Date(Date.now() - Math.floor(Math.random() * 20) * 86400000),
        description: 'Standard institutional collection for Academic Session 2026-2027',
      });
    }
    console.log('[Seeder] Incomes seeded');

    // 9. Seed School Expenses
    const expenseItems = [
      { title: 'Campus Electricity & Power Grid Bill', category: 'Electricity', amount: 38000, paymentMethod: 'Bank', paidTo: 'State Electricity Board', voucherNo: 'VOU-2026-01' },
      { title: 'High Speed Optical Fiber & Campus Wi-Fi', category: 'Internet', amount: 8500, paymentMethod: 'Online / UPI', paidTo: 'Airtel Broadband Ltd', voucherNo: 'VOU-2026-02' },
      { title: 'Classroom Smart Board & Laboratory Maintenance', category: 'Maintenance', amount: 24000, paymentMethod: 'Bank', paidTo: 'TechEdu Solutions', voucherNo: 'VOU-2026-03' },
      { title: 'Quarterly Office Printing & Stationery Supply', category: 'Stationery', amount: 16500, paymentMethod: 'Cash', paidTo: 'Navneet Stationers', voucherNo: 'VOU-2026-04' },
      { title: 'School Campus Sanitization & Daily Cleaning', category: 'Cleaning', amount: 14000, paymentMethod: 'Cash', paidTo: 'CleanCare Services', voucherNo: 'VOU-2026-05' },
      { title: 'Annual Sports & Cultural Meet Logistics', category: 'Events', amount: 42000, paymentMethod: 'Bank', paidTo: 'Olympus Event Organizers', voucherNo: 'VOU-2026-06' },
      { title: 'School Bus Fleet Fuel & Servicing', category: 'Transport', amount: 31000, paymentMethod: 'Bank', paidTo: 'Indian Oil & Service Hub', voucherNo: 'VOU-2026-07' },
    ];

    for (const exp of expenseItems) {
      await Expense.create({
        ...exp,
        date: new Date(Date.now() - Math.floor(Math.random() * 20) * 86400000),
        description: 'Approved by school administration and accountant',
      });
    }
    console.log('[Seeder] Expenses seeded');

    console.log('✅ ALL SEED DATA POPULATED SUCCESSFULLY!');
    process.exit(0);
  } catch (error) {
    console.error('[Seeder Error]', error);
    process.exit(1);
  }
};

seedData();
