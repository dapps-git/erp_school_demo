import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import { useSchool } from '../../context/SchoolContext';
import { Modal } from '../../components/Modal';
import {
  User,
  BookOpen,
  Users,
  MapPin,
  CreditCard,
  Sparkles,
  Check,
  X,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';

const DEFAULT_FEES = [
  { name: 'TUITION FEE', amount: 10300, selected: true },
  { name: 'BOOK FEE-KIDS 1', amount: 1740, selected: true },
  { name: 'UNIFORM FEE (1 PAIR)', amount: 495, selected: true },
  { name: 'EXAM FEE', amount: 600, selected: true },
  { name: 'UNIFORM FEE (2 PAIR)', amount: 990, selected: true },
];

const emptyAddress = () => ({
  houseName: '',
  place: '',
  post: '',
  pin: '',
  country: 'India',
  state: '',
  district: '',
  revenueDistrict: '',
  localGovtBody: '',
  districtPanchayat: '',
  officePhone: '',
});

const emptyCommAddress = () => ({
  houseName: '',
  place: '',
  post: '',
  pin: '',
  country: 'India',
  state: '',
  district: '',
  officePhone: '',
});

export const StudentFormModal = ({ isOpen, onClose, student, onSaved }) => {
  const { classes, addToast, settings, formatCurrency } = useSchool();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    admissionNo: '',
    admissionDate: new Date().toISOString().split('T')[0],
    name: '',
    dob: '2015-01-01',
    placeOfBirth: '',
    gender: 'Male',
    nationality: 'Indian',
    dobProof: '',
    aadharNumber: '',
    religion: '',
    caste: '',
    category: '',
    identificationMarks: '',
    bloodGroup: 'A+',
    photo: '',

    academicYear: settings?.academicYear || '2026-2027',
    classId: '',
    divisionId: '',
    rollNo: '01',
    previousSchool: '',
    lastSchoolPlace: '',
    lastClassAttended: '',
    lastYearOfStudy: '',
    tcNumberAndDate: '',

    fatherName: '',
    fatherOccupation: '',
    fatherMobile: '',
    motherName: '',
    motherOccupation: '',
    motherEmail: '',
    motherMobile: '',

    permanentAddress: emptyAddress(),
    sameAsPermanentAddress: true,
    communicationAddress: emptyCommAddress(),

    selectedFees: DEFAULT_FEES.map((f) => ({ ...f })),

    status: 'active',
    notes: '',
  });

  const [activeTab, setActiveTab] = useState('basic');
  const [submitting, setSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    if (student) {
      setFormData({
        admissionNo: student.admissionNo || '',
        admissionDate: student.admissionDate
          ? new Date(student.admissionDate).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        name: student.name || '',
        dob: student.dob ? new Date(student.dob).toISOString().split('T')[0] : '2015-01-01',
        placeOfBirth: student.placeOfBirth || '',
        gender: student.gender || 'Male',
        nationality: student.nationality || 'Indian',
        dobProof: student.dobProof || '',
        aadharNumber: student.aadharNumber || '',
        religion: student.religion || '',
        caste: student.caste || '',
        category: student.category || '',
        identificationMarks: student.identificationMarks || '',
        bloodGroup: student.bloodGroup || 'A+',
        photo: student.photo || '',

        academicYear: student.academicYear || settings?.academicYear || '2026-2027',
        classId: student.classId?._id || student.classId || '',
        divisionId: student.divisionId?._id || student.divisionId || '',
        rollNo: student.rollNo || '01',
        previousSchool: student.previousSchool || '',
        lastSchoolPlace: student.lastSchoolPlace || '',
        lastClassAttended: student.lastClassAttended || '',
        lastYearOfStudy: student.lastYearOfStudy || '',
        tcNumberAndDate: student.tcNumberAndDate || '',

        fatherName: student.fatherName || '',
        fatherOccupation: student.fatherOccupation || '',
        fatherMobile: student.fatherMobile || student.parentPhone || '',
        motherName: student.motherName || '',
        motherOccupation: student.motherOccupation || '',
        motherEmail: student.motherEmail || student.email || '',
        motherMobile: student.motherMobile || student.altPhone || '',

        permanentAddress: {
          ...emptyAddress(),
          ...(student.permanentAddress || {}),
          houseName: student.permanentAddress?.houseName || student.address || '',
        },
        sameAsPermanentAddress:
          student.sameAsPermanentAddress !== undefined ? student.sameAsPermanentAddress : true,
        communicationAddress: {
          ...emptyCommAddress(),
          ...(student.communicationAddress || {}),
        },

        selectedFees:
          Array.isArray(student.selectedFees) && student.selectedFees.length > 0
            ? student.selectedFees.map((f) => ({ ...f }))
            : DEFAULT_FEES.map((f) => ({ ...f })),

        status: student.status || 'active',
        notes: student.notes || '',
      });
    } else {
      setFormData({
        admissionNo: `ADM-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        admissionDate: new Date().toISOString().split('T')[0],
        name: '',
        dob: '2015-01-01',
        placeOfBirth: '',
        gender: 'Male',
        nationality: 'Indian',
        dobProof: '',
        aadharNumber: '',
        religion: '',
        caste: '',
        category: '',
        identificationMarks: '',
        bloodGroup: 'A+',
        photo: '',

        academicYear: settings?.academicYear || '2026-2027',
        classId: '',
        divisionId: '',
        rollNo: '01',
        previousSchool: '',
        lastSchoolPlace: '',
        lastClassAttended: '',
        lastYearOfStudy: '',
        tcNumberAndDate: '',

        fatherName: '',
        fatherOccupation: '',
        fatherMobile: '',
        motherName: '',
        motherOccupation: '',
        motherEmail: '',
        motherMobile: '',

        permanentAddress: emptyAddress(),
        sameAsPermanentAddress: true,
        communicationAddress: emptyCommAddress(),

        selectedFees: DEFAULT_FEES.map((f) => ({ ...f })),

        status: 'active',
        notes: '',
      });
    }
    setActiveTab('basic');
  }, [student, classes, settings, isOpen]);

  const selectedClassObj = classes.find((c) => c._id === formData.classId);
  const availableDivisions = selectedClassObj?.divisions || [];

  const handleClassChange = (newClassId) => {
    const cls = classes.find((c) => c._id === newClassId);
    setFormData({
      ...formData,
      classId: newClassId,
      divisionId: cls?.divisions?.[0]?._id || '',
    });
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      const dataUrl = reader.result;
      setUploadingPhoto(true);
      try {
        const res = await api.uploadImage(dataUrl, 'school_erp/students');
        if (res.success && res.url) {
          setFormData((prev) => ({ ...prev, photo: res.url }));
          addToast('Photo uploaded to Cloudinary', 'success');
        } else {
          setFormData((prev) => ({ ...prev, photo: dataUrl }));
        }
      } catch (err) {
        addToast(err.message || 'Cloudinary upload failed, using local preview', 'warning');
        setFormData((prev) => ({ ...prev, photo: dataUrl }));
      } finally {
        setUploadingPhoto(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const updatePermAddr = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      permanentAddress: { ...prev.permanentAddress, [field]: value },
    }));
  };

  const updateCommAddr = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      communicationAddress: { ...prev.communicationAddress, [field]: value },
    }));
  };

  const handleAddFeeRow = () => {
    setFormData((prev) => ({
      ...prev,
      selectedFees: [...prev.selectedFees, { name: '', amount: 0, selected: true }],
    }));
  };

  const handleFeeChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = prev.selectedFees.map((fee, idx) =>
        idx === index ? { ...fee, [field]: value } : fee
      );
      return { ...prev, selectedFees: updated };
    });
  };

  const handleDeleteFeeRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      selectedFees: prev.selectedFees.filter((_, idx) => idx !== index),
    }));
  };

  const totalSelectedFees = formData.selectedFees.reduce(
    (sum, fee) => (fee.selected ? sum + (Number(fee.amount) || 0) : sum),
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      addToast('Student name is required', 'error');
      setActiveTab('basic');
      return;
    }
    if (!formData.classId || !formData.divisionId) {
      addToast('Please select a Class and Division', 'error');
      setActiveTab('academic');
      return;
    }
    const primaryPhone = formData.fatherMobile.trim() || formData.motherMobile.trim();
    if (!primaryPhone) {
      addToast("Father's or Mother's mobile number is required", 'error');
      setActiveTab('parent');
      return;
    }

    const perm = formData.permanentAddress;
    const formattedAddress = [
      perm.houseName,
      perm.place,
      perm.post,
      perm.district,
      perm.state,
      perm.pin ? `PIN: ${perm.pin}` : '',
    ]
      .filter(Boolean)
      .join(', ');

    const payload = {
      ...formData,
      parentPhone: primaryPhone,
      altPhone:
        formData.fatherMobile.trim() && formData.motherMobile.trim()
          ? formData.motherMobile.trim()
          : '',
      address: formattedAddress,
      selectedFees: formData.selectedFees.filter((f) => f.name.trim() !== ''),
    };

    setSubmitting(true);
    try {
      if (student) {
        await api.updateStudent(student._id, payload);
        addToast('Student record updated successfully', 'success');
      } else {
        await api.createStudent(payload);
        addToast('New student enrolled successfully', 'success');
      }
      onSaved();
      onClose();
    } catch (err) {
      addToast(err.message || 'Failed to save student', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={student ? `Edit Student: ${student.name}` : 'New Student Admission'}
      subtitle="Complete student basic, academic, parent, contact and fee details."
      maxWidth="max-w-4xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3">
          {[
            { id: 'basic', label: '1. Basic Details', icon: User },
            { id: 'academic', label: '2. Academic Info', icon: BookOpen },
            { id: 'parent', label: '3. Parent Details', icon: Users },
            { id: 'address', label: '4. Contact Details', icon: MapPin },
            { id: 'fees', label: '5. Choose Fees', icon: CreditCard },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-sky-500 text-white shadow-xs'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Basic Details */}
        {activeTab === 'basic' && (
          <div className="space-y-5">
            {/* Student Register Details */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                Student Register Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label text-xs">Admission Number *</label>
                  <input
                    type="text"
                    value={formData.admissionNo}
                    onChange={(e) => setFormData({ ...formData, admissionNo: e.target.value })}
                    placeholder="e.g. ADM-2026-0123"
                    required
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label text-xs">Admission Date</label>
                  <input
                    type="date"
                    value={formData.admissionDate}
                    onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div className="pt-2 border-t border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                Personal Information
              </h4>
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-2">
                    <label className="form-label text-xs">Student Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Student Full Name"
                      required
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">Date Of Birth</label>
                    <input
                      type="date"
                      value={formData.dob}
                      onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">Place Of Birth</label>
                    <input
                      type="text"
                      value={formData.placeOfBirth}
                      onChange={(e) => setFormData({ ...formData, placeOfBirth: e.target.value })}
                      placeholder="Place of birth"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="form-label text-xs">Gender</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="form-select"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label text-xs">Nationality</label>
                    <input
                      type="text"
                      value={formData.nationality}
                      onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                      placeholder="e.g. Indian"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">No & Date Of Proof Produced For DOB</label>
                    <input
                      type="text"
                      value={formData.dobProof}
                      onChange={(e) => setFormData({ ...formData, dobProof: e.target.value })}
                      placeholder="Birth Cert No & Date"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">Aadhar Number</label>
                    <input
                      type="text"
                      value={formData.aadharNumber}
                      onChange={(e) => setFormData({ ...formData, aadharNumber: e.target.value })}
                      placeholder="12-digit Aadhar Number"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="form-label text-xs">Religion</label>
                    <select
                      value={formData.religion}
                      onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
                      className="form-select"
                    >
                      <option value="">-- Select Religion --</option>
                      <option value="Hindu">Hindu</option>
                      <option value="Muslim">Muslim</option>
                      <option value="Christian">Christian</option>
                      <option value="Sikh">Sikh</option>
                      <option value="Buddhist">Buddhist</option>
                      <option value="Jain">Jain</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label text-xs">Caste</label>
                    <input
                      type="text"
                      value={formData.caste}
                      onChange={(e) => setFormData({ ...formData, caste: e.target.value })}
                      placeholder="Caste"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="form-select"
                    >
                      <option value="">-- Select Category --</option>
                      <option value="General">General</option>
                      <option value="OBC">OBC</option>
                      <option value="OEC">OEC</option>
                      <option value="SC">SC</option>
                      <option value="ST">ST</option>
                      <option value="EWS">EWS</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label text-xs">Blood Group</label>
                    <select
                      value={formData.bloodGroup}
                      onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                      className="form-select"
                    >
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  <div>
                    <label className="form-label text-xs">Identification Marks</label>
                    <input
                      type="text"
                      value={formData.identificationMarks}
                      onChange={(e) =>
                        setFormData({ ...formData, identificationMarks: e.target.value })
                      }
                      placeholder="e.g. Mole on left cheek"
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label text-xs">Student Photo</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={formData.photo}
                        onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                        placeholder="Photo URL or upload"
                        className="form-input flex-1"
                      />
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploadingPhoto}
                        onClick={() => fileInputRef.current?.click()}
                        className="btn-outline btn-sm flex items-center gap-1 whitespace-nowrap"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingPhoto ? 'Uploading...' : 'Choose Photo'}</span>
                      </button>
                      {formData.photo && (
                        <img
                          src={formData.photo}
                          alt="Preview"
                          className="w-9 h-9 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Academic Details & Last School Attended */}
        {activeTab === 'academic' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="form-label text-xs">Academic Year</label>
                <select
                  value={formData.academicYear}
                  onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                  className="form-select"
                >
                  <option value="2026-2027">2026-2027</option>
                  <option value="2025-2026">2025-2026</option>
                </select>
              </div>

              <div>
                <label className="form-label text-xs">Standard / Class *</label>
                <select
                  value={formData.classId}
                  onChange={(e) => handleClassChange(e.target.value)}
                  required
                  className="form-select"
                >
                  <option value="">-- select --</option>
                  {classes.map((cls) => (
                    <option key={cls._id} value={cls._id}>
                      Class {cls.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label text-xs">Division / Section *</label>
                <select
                  value={formData.divisionId}
                  onChange={(e) => setFormData({ ...formData, divisionId: e.target.value })}
                  required
                  className="form-select"
                >
                  <option value="">-- select --</option>
                  {availableDivisions.map((div) => (
                    <option key={div._id} value={div._id}>
                      Division {div.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label text-xs">Roll Number *</label>
                <input
                  type="text"
                  value={formData.rollNo}
                  onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                  placeholder="e.g. 01"
                  required
                  className="form-input"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                Details Of Last School Attended
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="form-label text-xs">School Name</label>
                  <input
                    type="text"
                    value={formData.previousSchool}
                    onChange={(e) => setFormData({ ...formData, previousSchool: e.target.value })}
                    placeholder="School Name"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label text-xs">Place</label>
                  <input
                    type="text"
                    value={formData.lastSchoolPlace}
                    onChange={(e) => setFormData({ ...formData, lastSchoolPlace: e.target.value })}
                    placeholder="Place"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label text-xs">Class Attended Last</label>
                  <input
                    type="text"
                    value={formData.lastClassAttended}
                    onChange={(e) =>
                      setFormData({ ...formData, lastClassAttended: e.target.value })
                    }
                    placeholder="Class Attended Last"
                    className="form-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="form-label text-xs">Year Of Study</label>
                  <input
                    type="text"
                    value={formData.lastYearOfStudy}
                    onChange={(e) => setFormData({ ...formData, lastYearOfStudy: e.target.value })}
                    placeholder="e.g. 2025-2026"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label text-xs">Number And Date Of TC</label>
                  <input
                    type="text"
                    value={formData.tcNumberAndDate}
                    onChange={(e) => setFormData({ ...formData, tcNumberAndDate: e.target.value })}
                    placeholder="TC No & Date"
                    className="form-input"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Parent Details (No Educational Qlf, No Father Email, No Guardian Section) */}
        {activeTab === 'parent' && (
          <div className="space-y-5">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                Father&apos;s Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="form-label text-xs">Father&apos;s Name</label>
                  <input
                    type="text"
                    value={formData.fatherName}
                    onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                    placeholder="Father's Name"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label text-xs">Occupation</label>
                  <input
                    type="text"
                    value={formData.fatherOccupation}
                    onChange={(e) =>
                      setFormData({ ...formData, fatherOccupation: e.target.value })
                    }
                    placeholder="Father's Occupation"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label text-xs">Father&apos;s Mobile *</label>
                  <input
                    type="tel"
                    value={formData.fatherMobile}
                    onChange={(e) => setFormData({ ...formData, fatherMobile: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="form-input"
                  />
                  <p className="text-[11px] text-amber-600 mt-1">
                    SMS will be sent to this phone number
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                Mother&apos;s Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="form-label text-xs">Mother&apos;s Name</label>
                  <input
                    type="text"
                    value={formData.motherName}
                    onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
                    placeholder="Mother's Name"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label text-xs">Occupation</label>
                  <input
                    type="text"
                    value={formData.motherOccupation}
                    onChange={(e) =>
                      setFormData({ ...formData, motherOccupation: e.target.value })
                    }
                    placeholder="Mother's Occupation"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label text-xs">Mother&apos;s Mobile</label>
                  <input
                    type="tel"
                    value={formData.motherMobile}
                    onChange={(e) => setFormData({ ...formData, motherMobile: e.target.value })}
                    placeholder="+91 98765 43211"
                    className="form-input"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Contact Details */}
        {activeTab === 'address' && (
          <div className="space-y-5">
            {/* Permanent Address */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                Permanent Address
              </h4>
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="form-label text-xs">House Name</label>
                    <input
                      type="text"
                      value={formData.permanentAddress.houseName}
                      onChange={(e) => updatePermAddr('houseName', e.target.value)}
                      placeholder="House Name"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">Place</label>
                    <input
                      type="text"
                      value={formData.permanentAddress.place}
                      onChange={(e) => updatePermAddr('place', e.target.value)}
                      placeholder="Place"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">Post</label>
                    <input
                      type="text"
                      value={formData.permanentAddress.post}
                      onChange={(e) => updatePermAddr('post', e.target.value)}
                      placeholder="Post Office"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">PIN</label>
                    <input
                      type="text"
                      value={formData.permanentAddress.pin}
                      onChange={(e) => updatePermAddr('pin', e.target.value)}
                      placeholder="PIN Code"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="form-label text-xs">Country</label>
                    <input
                      type="text"
                      value={formData.permanentAddress.country}
                      onChange={(e) => updatePermAddr('country', e.target.value)}
                      placeholder="India"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">State</label>
                    <input
                      type="text"
                      value={formData.permanentAddress.state}
                      onChange={(e) => updatePermAddr('state', e.target.value)}
                      placeholder="State"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">District</label>
                    <input
                      type="text"
                      value={formData.permanentAddress.district}
                      onChange={(e) => updatePermAddr('district', e.target.value)}
                      placeholder="District"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">Revenue District</label>
                    <input
                      type="text"
                      value={formData.permanentAddress.revenueDistrict}
                      onChange={(e) => updatePermAddr('revenueDistrict', e.target.value)}
                      placeholder="Revenue District"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="form-label text-xs">Local Govt Body</label>
                    <input
                      type="text"
                      value={formData.permanentAddress.localGovtBody}
                      onChange={(e) => updatePermAddr('localGovtBody', e.target.value)}
                      placeholder="Local Govt Body"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">District Panchayat</label>
                    <input
                      type="text"
                      value={formData.permanentAddress.districtPanchayat}
                      onChange={(e) => updatePermAddr('districtPanchayat', e.target.value)}
                      placeholder="District Panchayat"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">Office Phone Number</label>
                    <input
                      type="tel"
                      value={formData.permanentAddress.officePhone}
                      onChange={(e) => updatePermAddr('officePhone', e.target.value)}
                      placeholder="Office Phone Number"
                      className="form-input"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Communication Address with Tick / Cross toggle */}
            <div className="pt-3 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Communication Address
                </h4>

                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      sameAsPermanentAddress: !prev.sameAsPermanentAddress,
                    }))
                  }
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    formData.sameAsPermanentAddress
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  {formData.sameAsPermanentAddress ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>Same As Permanent Address</span>
                    </>
                  ) : (
                    <>
                      <X className="w-4 h-4 text-rose-600" />
                      <span>Different Communication Address</span>
                    </>
                  )}
                </button>
              </div>

              {formData.sameAsPermanentAddress ? (
                <p className="text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
                  Communication address is marked as same as Permanent Address. Click the toggle
                  above (✗) to enter a different communication address.
                </p>
              ) : (
                <div className="space-y-3 p-3 rounded-xl bg-slate-50/70 border border-slate-200/70">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="form-label text-xs">House Name</label>
                      <input
                        type="text"
                        value={formData.communicationAddress.houseName}
                        onChange={(e) => updateCommAddr('houseName', e.target.value)}
                        placeholder="House Name"
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="form-label text-xs">Place</label>
                      <input
                        type="text"
                        value={formData.communicationAddress.place}
                        onChange={(e) => updateCommAddr('place', e.target.value)}
                        placeholder="Place"
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="form-label text-xs">Post</label>
                      <input
                        type="text"
                        value={formData.communicationAddress.post}
                        onChange={(e) => updateCommAddr('post', e.target.value)}
                        placeholder="Post"
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="form-label text-xs">PIN</label>
                      <input
                        type="text"
                        value={formData.communicationAddress.pin}
                        onChange={(e) => updateCommAddr('pin', e.target.value)}
                        placeholder="PIN"
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="form-label text-xs">Country</label>
                      <input
                        type="text"
                        value={formData.communicationAddress.country}
                        onChange={(e) => updateCommAddr('country', e.target.value)}
                        placeholder="India"
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="form-label text-xs">State</label>
                      <input
                        type="text"
                        value={formData.communicationAddress.state}
                        onChange={(e) => updateCommAddr('state', e.target.value)}
                        placeholder="State"
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="form-label text-xs">District</label>
                      <input
                        type="text"
                        value={formData.communicationAddress.district}
                        onChange={(e) => updateCommAddr('district', e.target.value)}
                        placeholder="District"
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="form-label text-xs">Office Phone Number</label>
                      <input
                        type="tel"
                        value={formData.communicationAddress.officePhone}
                        onChange={(e) => updateCommAddr('officePhone', e.target.value)}
                        placeholder="Office Phone Number"
                        className="form-input"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Status & Notes */}
            <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label text-xs">Enrolment Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="form-select"
                >
                  <option value="active">Active (Enrolled)</option>
                  <option value="inactive">Inactive</option>
                  <option value="left">Left School / TC Issued</option>
                </select>
              </div>
              <div>
                <label className="form-label text-xs">Administrative Notes / Medical Remarks</label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Allergy remarks, special talent"
                  className="form-input"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Choose Fees */}
        {activeTab === 'fees' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Choose Fees
              </h4>
              <button
                type="button"
                onClick={handleAddFeeRow}
                className="btn-primary btn-sm flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Fee</span>
              </button>
            </div>

            <div className="table-container border border-slate-200 rounded-xl overflow-hidden">
              <table className="school-table text-xs w-full">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="w-16 text-center">Select</th>
                    <th>Fee Name</th>
                    <th className="w-36">Amount</th>
                    <th className="w-16 text-center">Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.selectedFees.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center py-6 text-slate-400">
                        No fees added. Click &quot;Add Fee&quot; to add fee items.
                      </td>
                    </tr>
                  ) : (
                    formData.selectedFees.map((fee, idx) => (
                      <tr key={idx}>
                        <td className="text-center">
                          <input
                            type="checkbox"
                            checked={Boolean(fee.selected)}
                            onChange={(e) => handleFeeChange(idx, 'selected', e.target.checked)}
                            className="w-4 h-4 accent-sky-600 rounded cursor-pointer"
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            value={fee.name}
                            onChange={(e) => handleFeeChange(idx, 'name', e.target.value)}
                            placeholder="Fee Name"
                            className="form-input py-1 text-xs"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            value={fee.amount}
                            onChange={(e) => handleFeeChange(idx, 'amount', Number(e.target.value))}
                            placeholder="0"
                            className="form-input py-1 text-xs font-mono"
                          />
                        </td>
                        <td className="text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteFeeRow(idx)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Fee"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-2 text-xs font-semibold text-slate-700 bg-sky-50 border border-sky-100 rounded-lg px-4 py-2.5">
              <span>Total Selected Fees:</span>
              <span className="text-sky-700 font-mono text-sm">
                {formatCurrency ? formatCurrency(totalSelectedFees) : `₹${totalSelectedFees}`}
              </span>
            </div>
          </div>
        )}

        {/* Footer controls */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <span>Step:</span>
            <span className="font-semibold text-slate-700 capitalize">{activeTab}</span>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="btn-outline btn-sm">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary btn-sm flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{student ? 'Update Student' : 'Enroll Student'}</span>
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
