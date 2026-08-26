const ApiError = require('../utils/ApiError');

module.exports = (err, req, res, next) => {
    let error = err;

    if (!(error instanceof ApiError)) {
        const statusCode = error.statusCode ? error.statusCode : 500;
        let message = error.message || 'Internal Server Error';
        let errors = [];

        // Sequelize Validation Errors
        if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
            errors = error.errors.map(item => ({
                field: item.path,
                message: item.message
            }));
            message = error.name === 'SequelizeUniqueConstraintError' ? 'Duplicate field value entered' : 'Validation failed';
            error.statusCode = error.name === 'SequelizeUniqueConstraintError' ? 409 : 400;
        }

        // Keep Joi validation logic intact if it throws here as well
        if (error.isJoi) {
            errors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message
            }));
            message = 'Validation failed';
            error.statusCode = 400;
        }

        error = new ApiError(error.statusCode || statusCode, message, errors, err.stack);
    }

    const response = {
        success: error.success,
        message: error.message,
        errors: error.errors.length > 0 ? error.errors : undefined,
        ...(process.env.NODE_ENV === 'development' ? { stack: error.stack } : {})
    };

    if (process.env.NODE_ENV === 'development') {
        console.error(err);
    }

    res.status(error.statusCode).json(response);
};
