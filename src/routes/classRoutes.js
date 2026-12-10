const express = require('express');
const router = express.Router();
const {
  getAllClasses,
  addClass,
  addDivision,
  updateDivision,
  deleteDivision,
} = require('../controllers/classController');
const { protect, adminOnly } = require('../middlewares/auth');

router.get('/', protect, getAllClasses);
router.post('/', protect, adminOnly, addClass);
router.post('/:classId/divisions', protect, adminOnly, addDivision);
router.put('/divisions/:id', protect, adminOnly, updateDivision);
router.delete('/divisions/:id', protect, adminOnly, deleteDivision);

module.exports = router;
