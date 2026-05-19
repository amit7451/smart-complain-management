const express = require('express');
const router = express.Router();
const {
    createComplaint,
    getAllComplaints,
    searchComplaints,
    getComplaintById,
    updateComplaint,
    deleteComplaint,
    getAnalytics,
} = require('../controllers/complaintController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { createComplaintValidator, updateComplaintValidator } = require('../validators/complaintValidator');

// Search must be before /:id to avoid conflict
router.get('/search', searchComplaints);
router.get('/analytics', protect, getAnalytics);

router.route('/')
    .get(protect, getAllComplaints)
    .post(optionalAuth, createComplaintValidator, createComplaint);

router.route('/:id')
    .get(protect, getComplaintById)
    .put(protect, updateComplaintValidator, updateComplaint)
    .delete(protect, deleteComplaint);

module.exports = router;