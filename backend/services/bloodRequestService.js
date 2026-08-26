const { BloodRequest, BloodRequestDonorMatch } = require('../models/BloodRequest');
const Donor = require('../models/Donor');
const ApiError = require('../utils/ApiError');
const matchingService = require('./matchingService');
const notificationService = require('./notificationService');
const { Op } = require('sequelize');

const createBloodRequest = async (requestData, userId = null) => {
    const bloodRequest = await BloodRequest.create({
        ...requestData,
        requesterId: userId
    });

    matchingService.matchDonors(bloodRequest.id).catch(console.error);

    return bloodRequest;
};

const getBloodRequests = async (query = {}) => {
    const { bloodGroup, status, emergencyLevel, city, page = 1, limit = 20, sort = '-createdAt' } = query;
    
    const where = {};
    if (bloodGroup) where.bloodGroup = encodeURIComponent(bloodGroup) === bloodGroup ? decodeURIComponent(bloodGroup) : bloodGroup;
    if (status) where.status = status;
    if (emergencyLevel) where.emergencyLevel = emergencyLevel;
    if (city) where.city = { [Op.like]: `%${city}%` };

    const offset = (parseInt(page) - 1) * parseInt(limit);
    let order = [];
    if (sort.startsWith('-')) {
        order = [[sort.substring(1), 'DESC']];
    } else {
        order = [[sort, 'ASC']];
    }

    const { rows: requests, count: total } = await BloodRequest.findAndCountAll({
        where,
        order,
        limit: parseInt(limit),
        offset
    });

    return {
        requests,
        meta: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            totalPages: Math.ceil(total / parseInt(limit))
        }
    };
};

const getBloodRequestById = async (id) => {
    const request = await BloodRequest.findByPk(id, {
        include: [{ model: Donor, as: 'matchedDonors', attributes: ['id', 'fullName', 'bloodGroup', 'phone', 'city'] }]
    });
    if (!request) throw new ApiError(404, 'Blood request not found');
    return request;
};

const updateBloodRequest = async (id, updateData, userId = null, role = 'user') => {
    const request = await BloodRequest.findByPk(id);
    if (!request) throw new ApiError(404, 'Blood request not found');
    
    if (role !== 'admin' && request.requesterId && request.requesterId !== userId) {
        throw new ApiError(403, 'Not authorized to update this request');
    }

    await request.update(updateData);

    if (updateData.status === 'fulfilled') {
        notificationService.notifyEvent('requestFulfilled', { request });
    }

    return request;
};

const cancelBloodRequest = async (id, userId = null, role = 'user') => {
    return updateBloodRequest(id, { status: 'cancelled' }, userId, role);
};

module.exports = {
    createBloodRequest,
    getBloodRequests,
    getBloodRequestById,
    updateBloodRequest,
    cancelBloodRequest
};
