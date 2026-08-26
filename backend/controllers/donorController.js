const donorService = require('../services/donorService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const registerDonor = asyncHandler(async (req, res) => {
    const userId = req.user ? req.user.id : null;
    const donor = await donorService.createDonor(req.body, userId);
    res.status(201).json(new ApiResponse(201, donor, 'Donor registered successfully'));
});

const getDonors = asyncHandler(async (req, res) => {
    const result = await donorService.getDonors(req.query);
    res.status(200).json(new ApiResponse(200, result.donors, 'Donors retrieved successfully', result.meta));
});

const getDonorById = asyncHandler(async (req, res) => {
    const donor = await donorService.getDonorById(req.params.id);
    res.status(200).json(new ApiResponse(200, donor, 'Donor details retrieved'));
});

const updateDonor = asyncHandler(async (req, res) => {
    const role = req.user ? req.user.role : 'user';
    const userId = req.user ? req.user.id : null;
    const donor = await donorService.updateDonor(req.params.id, req.body, userId, role);
    res.status(200).json(new ApiResponse(200, donor, 'Donor updated successfully'));
});

const deleteDonor = asyncHandler(async (req, res) => {
    const role = req.user ? req.user.role : 'user';
    const userId = req.user ? req.user.id : null;
    await donorService.deleteDonor(req.params.id, userId, role);
    res.status(200).json(new ApiResponse(200, null, 'Donor deleted successfully'));
});

module.exports = {
    registerDonor,
    getDonors,
    getDonorById,
    updateDonor,
    deleteDonor
};
