const bloodRequestService = require('../services/bloodRequestService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const createRequest = asyncHandler(async (req, res) => {
    const userId = req.user ? req.user.id : null;
    const request = await bloodRequestService.createBloodRequest(req.body, userId);
    res.status(201).json(new ApiResponse(201, request, 'Blood request created successfully'));
});

const getRequests = asyncHandler(async (req, res) => {
    const result = await bloodRequestService.getBloodRequests(req.query);
    res.status(200).json(new ApiResponse(200, result.requests, 'Requests retrieved successfully', result.meta));
});

const getRequestById = asyncHandler(async (req, res) => {
    const request = await bloodRequestService.getBloodRequestById(req.params.id);
    res.status(200).json(new ApiResponse(200, request, 'Request details retrieved'));
});

const updateRequest = asyncHandler(async (req, res) => {
    const role = req.user ? req.user.role : 'user';
    const userId = req.user ? req.user.id : null;
    const request = await bloodRequestService.updateBloodRequest(req.params.id, req.body, userId, role);
    res.status(200).json(new ApiResponse(200, request, 'Request updated successfully'));
});

const cancelRequest = asyncHandler(async (req, res) => {
    const role = req.user ? req.user.role : 'user';
    const userId = req.user ? req.user.id : null;
    const request = await bloodRequestService.cancelBloodRequest(req.params.id, userId, role);
    res.status(200).json(new ApiResponse(200, request, 'Request cancelled successfully'));
});

module.exports = {
    createRequest,
    getRequests,
    getRequestById,
    updateRequest,
    cancelRequest
};
