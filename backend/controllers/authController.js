const authService = require('../services/authService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const register = asyncHandler(async (req, res) => {
    const data = await authService.registerUser(req.body);
    res.status(201).json(new ApiResponse(201, data, 'User registered successfully'));
});

const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const data = await authService.loginUser(email, password);
    res.status(200).json(new ApiResponse(200, data, 'Login successful'));
});

const getMe = asyncHandler(async (req, res) => {
    const user = await authService.getUserById(req.user.id);
    res.status(200).json(new ApiResponse(200, { user }, 'User details retrieved'));
});

const logout = asyncHandler(async (req, res) => {
    // In a stateless JWT architecture, logout is usually handled client-side by deleting the token.
    // If blacklisting is added later, it will be done here.
    res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

module.exports = {
    register,
    login,
    getMe,
    logout
};
