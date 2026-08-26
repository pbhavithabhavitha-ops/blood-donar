const User = require('../models/User');
const Donor = require('../models/Donor');
const { BloodRequest } = require('../models/BloodRequest');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { Op } = require('sequelize');

const getDashboardStats = asyncHandler(async (req, res) => {
    const [totalUsers, totalDonors, availableDonors, activeRequests, criticalRequests, fulfilledRequests] = await Promise.all([
        User.count(),
        Donor.count(),
        Donor.count({ where: { isAvailable: true } }),
        BloodRequest.count({ where: { status: 'active' } }),
        BloodRequest.count({ where: { emergencyLevel: 'critical', status: { [Op.in]: ['pending', 'active'] } } }),
        BloodRequest.count({ where: { status: 'fulfilled' } })
    ]);

    const recentRegistrations = await User.findAll({
        order: [['createdAt', 'DESC']],
        limit: 5,
        attributes: ['name', 'email', 'role', 'createdAt']
    });

    res.status(200).json(new ApiResponse(200, {
        totalUsers,
        totalDonors,
        availableDonors,
        activeRequests,
        criticalRequests,
        fulfilledRequests,
        recentRegistrations
    }, 'Dashboard stats retrieved'));
});

const getUsers = asyncHandler(async (req, res) => {
    const users = await User.findAll({ order: [['createdAt', 'DESC']] });
    res.status(200).json(new ApiResponse(200, users, 'Users retrieved'));
});

const updateUserStatus = asyncHandler(async (req, res) => {
    const user = await User.findByPk(req.params.id);
    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    if (req.body.isActive !== undefined) {
        await user.update({ isActive: req.body.isActive });
    }

    res.status(200).json(new ApiResponse(200, user, 'User status updated'));
});

module.exports = {
    getDashboardStats,
    getUsers,
    updateUserStatus
};
