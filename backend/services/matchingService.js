const Donor = require('../models/Donor');
const { BloodRequest } = require('../models/BloodRequest');
const notificationService = require('./notificationService');
const { Op } = require('sequelize');

const getCompatibleBloodGroups = (requestedGroup) => {
    const map = {
        'A+': ['A+', 'A-', 'O+', 'O-'],
        'A-': ['A-', 'O-'],
        'B+': ['B+', 'B-', 'O+', 'O-'],
        'B-': ['B-', 'O-'],
        'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
        'AB-': ['A-', 'B-', 'AB-', 'O-'],
        'O+': ['O+', 'O-'],
        'O-': ['O-']
    };
    return map[requestedGroup] || [];
};

const matchDonors = async (bloodRequestId) => {
    try {
        const request = await BloodRequest.findByPk(bloodRequestId);
        if (!request || (request.status !== 'pending' && request.status !== 'active')) return;

        const compatibleGroups = getCompatibleBloodGroups(request.bloodGroup);

        const matchedDonors = await Donor.findAll({
            where: {
                isAvailable: true,
                bloodGroup: { [Op.in]: compatibleGroups },
                city: { [Op.like]: `%${request.city}%` }
            },
            limit: 50
        });

        if (matchedDonors.length > 0) {
            await request.addMatchedDonors(matchedDonors);
            await request.update({ status: 'active' });

            for (const donor of matchedDonors) {
                if (donor.userId) {
                    await notificationService.createNotification({
                        userId: donor.userId,
                        title: 'Emergency Blood Request Match',
                        message: `Someone needs ${request.bloodGroup} blood in ${request.city}. Your blood group is compatible.`,
                        type: 'blood_request',
                        metadata: { requestId: request.id }
                    });
                }
            }
        }
    } catch (error) {
        console.error('Error in matchingService:', error);
    }
};

module.exports = {
    getCompatibleBloodGroups,
    matchDonors
};
