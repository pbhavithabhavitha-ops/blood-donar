const Joi = require('joi');
const ApiError = require('../utils/ApiError');

const validate = (schema) => (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true // Remove unknown fields
    });

    if (error) {
        const errors = error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message
        }));
        return next(new ApiError(400, 'Validation failed', errors));
    }

    req.body = value; // Replace body with validated/stripped value
    next();
};

const schemas = {
    authRegister: Joi.object({
        name: Joi.string().required().max(100),
        email: Joi.string().email().required(),
        password: Joi.string().min(8).required(),
        phone: Joi.string().optional().allow(''),
        role: Joi.string().valid('user', 'donor').optional() // Admin should be created manually or via special route
    }),
    authLogin: Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required()
    }),
    donorRegister: Joi.object({
        fullName: Joi.string().required().max(100),
        bloodGroup: Joi.string().valid('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-').required(),
        phone: Joi.string().required(),
        email: Joi.string().email().optional().allow(''),
        age: Joi.number().min(18).max(65).required(),
        gender: Joi.string().optional().allow(''),
        location: Joi.string().optional().allow(''),
        city: Joi.string().required(),
        district: Joi.string().optional().allow(''),
        state: Joi.string().optional().allow(''),
        pincode: Joi.string().optional().allow(''),
        isAvailable: Joi.boolean().optional(),
        lastDonationDate: Joi.date().optional()
    }),
    bloodRequestCreate: Joi.object({
        patientName: Joi.string().required(),
        bloodGroup: Joi.string().valid('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-').required(),
        unitsRequired: Joi.number().min(1).max(20).required(),
        hospitalName: Joi.string().required(),
        hospitalAddress: Joi.string().optional().allow(''),
        location: Joi.string().required(),
        city: Joi.string().optional().allow(''),
        district: Joi.string().optional().allow(''),
        state: Joi.string().optional().allow(''),
        contactName: Joi.string().required(),
        contactPhone: Joi.string().required(),
        emergencyLevel: Joi.string().valid('low', 'medium', 'high', 'critical').optional(),
        requiredDate: Joi.date().required()
    })
};

module.exports = { validate, schemas };
