const { body } = require('express-validator');

exports.createComplaintValidator = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').trim().isEmail().withMessage('Valid email is required'),
    body('title').trim().notEmpty().withMessage('Complaint title is required')
        .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),
    body('description').trim().notEmpty().withMessage('Description is required')
        .isLength({ min: 20 }).withMessage('Description must be at least 20 characters'),
    body('category').notEmpty().withMessage('Category is required')
        .isIn(['Water', 'Electricity', 'Roads', 'Sanitation', 'Noise', 'Safety', 'Other'])
        .withMessage('Invalid category'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('status').optional()
        .isIn(['Pending', 'In Progress', 'Resolved', 'Rejected'])
        .withMessage('Invalid status'),
];

exports.updateComplaintValidator = [
    body('status').optional()
        .isIn(['Pending', 'In Progress', 'Resolved', 'Rejected'])
        .withMessage('Invalid status value'),
];