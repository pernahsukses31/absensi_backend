const { validationResult, body } = require('express-validator');

// Helper function to check validation result
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: 'Validation Error',
            details: errors.array().map(err => err.msg)
        });
    }
    next();
};

// Validation rules for Login
const validateLogin = [
    body('email').isEmail().withMessage('Email tidak valid'),
    body('password').notEmpty().withMessage('Password wajib diisi'),
    validate
];

// Validation rules for Register (if needed later)
// const validateRegister = ...

module.exports = { validateLogin };
