const { validationResult } = require('express-validator');
const Complaint = require('../models/Complaint');

// @route   POST /api/complaints
exports.createComplaint = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: errors.array()[0].msg });
        }

        const { name, email, title, description, category, location, status } = req.body;
        const complaint = await Complaint.create({
            name, email, title, description, category, location,
            status: status || 'Pending',
            createdBy: req.user ? req.user.id : null,
        });

        res.status(201).json({ message: 'Complaint registered successfully', complaint });
    } catch (error) {
        next(error);
    }
};

// @route   GET /api/complaints
exports.getAllComplaints = async (req, res, next) => {
    try {
        const { category, status, page = 1, limit = 20 } = req.query;
        const filter = {};
        if (category) filter.category = category;
        if (status) filter.status = status;

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const [complaints, total] = await Promise.all([
            Complaint.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
            Complaint.countDocuments(filter),
        ]);

        res.json({ complaints, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
    } catch (error) {
        next(error);
    }
};

// @route   GET /api/complaints/search?location=Ghaziabad
exports.searchComplaints = async (req, res, next) => {
    try {
        const { location, q } = req.query;
        const filter = {};

        if (location) {
            filter.location = { $regex: location, $options: 'i' };
        }
        if (q) {
            filter.$or = [
                { title: { $regex: q, $options: 'i' } },
                { description: { $regex: q, $options: 'i' } },
                { location: { $regex: q, $options: 'i' } },
                { name: { $regex: q, $options: 'i' } },
            ];
        }

        const complaints = await Complaint.find(filter).sort({ createdAt: -1 }).limit(50);
        res.json({ complaints, total: complaints.length });
    } catch (error) {
        next(error);
    }
};

// @route   GET /api/complaints/:id
exports.getComplaintById = async (req, res, next) => {
    try {
        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
        res.json({ complaint });
    } catch (error) {
        next(error);
    }
};

// @route   PUT /api/complaints/:id
exports.updateComplaint = async (req, res, next) => {
    try {
        const { status, title, description, category, location, aiAnalysis } = req.body;
        const updateData = {};
        if (status) updateData.status = status;
        if (title) updateData.title = title;
        if (description) updateData.description = description;
        if (category) updateData.category = category;
        if (location) updateData.location = location;
        if (aiAnalysis) updateData.aiAnalysis = aiAnalysis;

        const complaint = await Complaint.findByIdAndUpdate(req.params.id, updateData, {
            new: true,
            runValidators: true,
        });
        if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

        res.json({ message: 'Complaint updated successfully', complaint });
    } catch (error) {
        next(error);
    }
};

// @route   DELETE /api/complaints/:id
exports.deleteComplaint = async (req, res, next) => {
    try {
        const complaint = await Complaint.findByIdAndDelete(req.params.id);
        if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
        res.json({ message: 'Complaint deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// @route   GET /api/complaints/analytics
exports.getAnalytics = async (req, res, next) => {
    try {
        const [
            totalComplaints,
            byStatus,
            byCategory,
            byLocation,
            recentTrend,
            highPriority,
        ] = await Promise.all([
            Complaint.countDocuments(),
            Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
            Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
            Complaint.aggregate([
                { $group: { _id: '$location', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 10 },
            ]),
            Complaint.aggregate([
                {
                    $group: {
                        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                        count: { $sum: 1 },
                    },
                },
                { $sort: { _id: 1 } },
                { $limit: 30 },
            ]),
            Complaint.countDocuments({ 'aiAnalysis.priority': { $in: ['High', 'Critical'] } }),
        ]);

        res.json({ totalComplaints, byStatus, byCategory, byLocation, recentTrend, highPriority });
    } catch (error) {
        next(error);
    }
};