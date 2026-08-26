const Donor = require('../models/Donor');
const { BloodRequest } = require('../models/BloodRequest');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { sequelize } = require('../config/db');

const getOverview = asyncHandler(async (req, res) => {
    const donorsByBloodGroupRaw = await Donor.findAll({
        attributes: ['bloodGroup', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
        group: ['bloodGroup'],
        order: [[sequelize.fn('COUNT', sequelize.col('id')), 'DESC']]
    });

    const donorsByBloodGroup = donorsByBloodGroupRaw.map(d => ({
        _id: d.bloodGroup,
        count: d.get('count')
    }));

    const donorsByCityRaw = await Donor.findAll({
        attributes: ['city', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
        group: ['city'],
        order: [[sequelize.fn('COUNT', sequelize.col('id')), 'DESC']],
        limit: 10
    });

    const donorsByCity = donorsByCityRaw.map(d => ({
        _id: d.city,
        count: d.get('count')
    }));

    const requestStatsRaw = await BloodRequest.findAll({
        attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
        group: ['status']
    });

    const requestStats = requestStatsRaw.map(d => ({
        _id: d.status,
        count: d.get('count')
    }));

    const totalRequests = requestStats.reduce((acc, curr) => acc + curr.count, 0);
    const fulfilledRequests = requestStats.find(r => r._id === 'fulfilled')?.count || 0;
    const fulfillmentRate = totalRequests > 0 ? ((fulfilledRequests / totalRequests) * 100).toFixed(2) + '%' : '0%';

    res.status(200).json(new ApiResponse(200, {
        donorsByBloodGroup,
        donorsByCity,
        requestStats,
        fulfillmentRate
    }, 'Analytics overview retrieved'));
});

module.exports = {
    getOverview
};
