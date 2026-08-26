const donorService = require('../services/donorService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const searchDonors = asyncHandler(async (req, res) => {
    const { bloodGroup, lat, lng, radius, page, limit } = req.query;
    
    // Default to a 50km radius if not specified
    const searchRadiusKm = radius ? parseFloat(radius) : 50;

    const result = await donorService.searchDonorsGeospatial(bloodGroup, lat, lng, searchRadiusKm, page, limit);
    
    res.status(200).json(new ApiResponse(200, result.donors, 'Search results retrieved', result.meta));
});

module.exports = {
    searchDonors
};
