const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            maxlength: [100, 'Name cannot exceed 100 characters'],
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            trim: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
        },
        title: {
            type: String,
            required: [true, 'Complaint title is required'],
            trim: true,
            maxlength: [200, 'Title cannot exceed 200 characters'],
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            trim: true,
            minlength: [20, 'Description must be at least 20 characters'],
        },
        category: {
            type: String,
            required: [true, 'Category is required'],
            enum: ['Water', 'Electricity', 'Roads', 'Sanitation', 'Noise', 'Safety', 'Other'],
        },
        location: {
            type: String,
            required: [true, 'Location is required'],
            trim: true,
        },
        status: {
            type: String,
            enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
            default: 'Pending',
        },
        // AI Analysis fields
        aiAnalysis: {
            priority: {
                type: String,
                enum: ['Low', 'Medium', 'High', 'Critical'],
                default: null,
            },
            department: { type: String, default: null },
            summary: { type: String, default: null },
            suggestedResponse: { type: String, default: null },
            analyzedAt: { type: Date, default: null },
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for performance
ComplaintSchema.index({ location: 'text', title: 'text', description: 'text' });
ComplaintSchema.index({ status: 1 });
ComplaintSchema.index({ category: 1 });
ComplaintSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Complaint', ComplaintSchema);