const User = require('../models/User');
const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN,
    });
};

const registerUser = async (userData) => {
    const { name, email, phone, password, role } = userData;

    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
        throw new ApiError(400, 'User already exists with this email');
    }

    const user = await User.create({
        name,
        email,
        phone,
        password,
        role: role || 'user'
    });

    const token = generateToken(user.id, user.role);

    return {
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive
        },
        token
    };
};

const loginUser = async (email, password) => {
    const user = await User.findOne({ where: { email } });
    if (!user) {
        throw new ApiError(401, 'Invalid credentials');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        throw new ApiError(401, 'Invalid credentials');
    }

    if (!user.isActive) {
        throw new ApiError(403, 'Your account has been deactivated');
    }

    const token = generateToken(user.id, user.role);

    return {
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive
        },
        token
    };
};

const getUserById = async (id) => {
    const user = await User.findByPk(id, { attributes: { exclude: ['password'] } });
    if (!user) {
        throw new ApiError(404, 'User not found');
    }
    return user;
};

module.exports = {
    registerUser,
    loginUser,
    getUserById,
    generateToken
};
