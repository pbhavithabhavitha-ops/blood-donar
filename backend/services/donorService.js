const Donor = require('../models/Donor');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { Op } = require('sequelize');
const { sequelize } = require('../config/db');

const createDonor = async (donorData, userId = null) => {
    if (userId) {
        const existingDonor = await Donor.findOne({ where: { userId } });
        if (existingDonor) throw new ApiError(400, 'User is already registered as a donor');
    }

    const donor = await Donor.create({
        ...donorData,
        userId
    });

    if (userId) {
        await User.update({ role: 'donor' }, { where: { id: userId } });
    }

    return donor;
};

const getDonors = async (query = {}) => {
    const { bloodGroup, city, state, available, page = 1, limit = 20, sort = 'createdAt' } = query;
    
    const where = {};
    if (bloodGroup) where.bloodGroup = encodeURIComponent(bloodGroup) === bloodGroup ? decodeURIComponent(bloodGroup) : bloodGroup;
    if (city) where.city = { [Op.like]: `%${city}%` };
    if (state) where.state = { [Op.like]: `%${state}%` };
    if (available === 'true') where.isAvailable = true;
    else if (available === 'false') where.isAvailable = false;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    // handle sort direction (sequelize default is ASC, we'll parse -createdAt)
    let order = [];
    if (sort.startsWith('-')) {
        order = [[sort.substring(1), 'DESC']];
    } else {
        order = [[sort, 'ASC']];
    }

    const { rows: donors, count: total } = await Donor.findAndCountAll({
        where,
        order,
        limit: parseInt(limit),
        offset
    });

    return {
        donors,
        meta: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            totalPages: Math.ceil(total / parseInt(limit))
        }
    };
};

const searchDonorsGeospatial = async (bloodGroup, lat, lng, radiusKm, page = 1, limit = 20) => {
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    // SQLite does not support native geolocation well without Spatialite.
    // We will use the Haversine formula directly in SQL to compute distance.
    const decodedBloodGroup = bloodGroup ? (encodeURIComponent(bloodGroup) === bloodGroup ? decodeURIComponent(bloodGroup) : bloodGroup) : null;
    
    let query = `SELECT *`;
    
    if (lat && lng) {
        query += `, (
            6371 * acos(
                cos(radians(${lat})) * cos(radians(lat)) * cos(radians(lng) - radians(${lng})) +
                sin(radians(${lat})) * sin(radians(lat))
            )
        ) AS distance`;
    }

    query += ` FROM Donors WHERE isAvailable = 1`;

    if (decodedBloodGroup) {
        query += ` AND bloodGroup = '${decodedBloodGroup}'`;
    }

    if (lat && lng) {
        query += ` HAVING distance < ${radiusKm} ORDER BY distance ASC`;
    } else {
        query += ` ORDER BY createdAt DESC`;
    }

    // Limit & offset (Note: SQLite handles LIMIT differently when HAVING is complex, but standard limit works)
    query += ` LIMIT ${parseInt(limit)} OFFSET ${offset}`;

    // Note: Due to SQLite not having native `radians`, `acos`, `cos`, `sin` out of the box in some compiled versions,
    // this query might fail if math extensions are not enabled.
    // If it fails, fallback is to fetch all matching blood group and filter in JS memory (not highly scalable, but works for SQLite migration).
    let donors = [];
    let total = 0;
    try {
        donors = await sequelize.query(query, { model: Donor, mapToModel: true });
        total = await Donor.count({ where: { isAvailable: true, ...(decodedBloodGroup && { bloodGroup: decodedBloodGroup }) } });
    } catch (err) {
        console.warn('Haversine SQL failed (probably missing SQLite math extensions). Falling back to JS memory filter.');
        const allDonors = await Donor.findAll({ where: { isAvailable: true, ...(decodedBloodGroup && { bloodGroup: decodedBloodGroup }) } });
        
        const deg2rad = (deg) => deg * (Math.PI / 180);
        const getDistanceFromLatLonInKm = (lat1, lon1, lat2, lon2) => {
            const R = 6371; 
            const dLat = deg2rad(lat2 - lat1);  
            const dLon = deg2rad(lon2 - lon1); 
            const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
            return R * c; 
        };

        if (lat && lng) {
            donors = allDonors.filter(d => getDistanceFromLatLonInKm(lat, lng, d.lat, d.lng) <= radiusKm).sort((a,b) => getDistanceFromLatLonInKm(lat, lng, a.lat, a.lng) - getDistanceFromLatLonInKm(lat, lng, b.lat, b.lng));
        } else {
            donors = allDonors;
        }

        total = donors.length;
        donors = donors.slice(offset, offset + parseInt(limit));
    }

    return {
        donors,
        meta: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            totalPages: Math.ceil(total / parseInt(limit))
        }
    };
};

const getDonorById = async (id) => {
    const donor = await Donor.findByPk(id);
    if (!donor) throw new ApiError(404, 'Donor not found');
    return donor;
};

const updateDonor = async (id, updateData, userId = null, role = 'user') => {
    const donor = await Donor.findByPk(id);
    if (!donor) throw new ApiError(404, 'Donor not found');
    
    if (role !== 'admin' && donor.userId && donor.userId !== userId) {
        throw new ApiError(403, 'Not authorized to update this donor profile');
    }

    await donor.update(updateData);
    return donor;
};

const deleteDonor = async (id, userId = null, role = 'user') => {
    const donor = await Donor.findByPk(id);
    if (!donor) throw new ApiError(404, 'Donor not found');
    
    if (role !== 'admin' && donor.userId && donor.userId !== userId) {
        throw new ApiError(403, 'Not authorized to delete this donor profile');
    }

    await donor.destroy();
    return true;
};

module.exports = {
    createDonor,
    getDonors,
    searchDonorsGeospatial,
    getDonorById,
    updateDonor,
    deleteDonor
};
