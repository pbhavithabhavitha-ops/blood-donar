const ApiError = require('../utils/ApiError');

const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return next(new ApiError(403, `User role '${req.user ? req.user.role : 'guest'}' is not authorized to access this route`));
        }
        next();
    };
};

module.exports = { authorizeRoles };
