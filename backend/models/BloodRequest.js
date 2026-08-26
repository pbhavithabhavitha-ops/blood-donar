const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');
const Donor = require('./Donor');

const BloodRequest = sequelize.define('BloodRequest', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  requesterId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: User, key: 'id' }
  },
  patientName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  bloodGroup: {
    type: DataTypes.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
    allowNull: false
  },
  unitsRequired: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 20 }
  },
  hospitalName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  hospitalAddress: {
    type: DataTypes.STRING
  },
  city: {
    type: DataTypes.STRING
  },
  district: {
    type: DataTypes.STRING
  },
  state: {
    type: DataTypes.STRING
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false
  },
  contactName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  contactPhone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  emergencyLevel: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
    defaultValue: 'medium'
  },
  status: {
    type: DataTypes.ENUM('pending', 'active', 'matched', 'fulfilled', 'cancelled', 'expired'),
    defaultValue: 'pending'
  },
  requiredDate: {
    type: DataTypes.DATE,
    allowNull: false
  }
}, {
  indexes: [
    { fields: ['bloodGroup'] },
    { fields: ['status'] },
    { fields: ['city'] }
  ]
});

// Since SQLite/Sequelize doesn't have an Array datatype easily mapable to object references without a junction table,
// we create a many-to-many relationship for matched donors.
const BloodRequestDonorMatch = sequelize.define('BloodRequestDonorMatch', {});
BloodRequest.belongsToMany(Donor, { through: BloodRequestDonorMatch, as: 'matchedDonors' });
Donor.belongsToMany(BloodRequest, { through: BloodRequestDonorMatch });

module.exports = { BloodRequest, BloodRequestDonorMatch };
