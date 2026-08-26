const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

const Donor = sequelize.define('Donor', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    unique: true,
    allowNull: true,
    references: { model: User, key: 'id' }
  },
  fullName: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  bloodGroup: {
    type: DataTypes.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    validate: { isEmail: true }
  },
  age: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 18, max: 65 }
  },
  gender: {
    type: DataTypes.STRING
  },
  location: {
    type: DataTypes.STRING
  },
  city: {
    type: DataTypes.STRING,
    allowNull: false
  },
  district: {
    type: DataTypes.STRING
  },
  state: {
    type: DataTypes.STRING
  },
  pincode: {
    type: DataTypes.STRING
  },
  // Replaced coordinates array with explicit lat/lng for simple Haversine queries in SQLite
  lat: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  lng: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  isAvailable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  lastDonationDate: {
    type: DataTypes.DATE
  },
  medicalEligibilityStatus: {
    type: DataTypes.ENUM('Eligible', 'Ineligible', 'Pending'),
    defaultValue: 'Eligible'
  }
}, {
  indexes: [
    { fields: ['bloodGroup'] },
    { fields: ['city'] },
    { fields: ['isAvailable'] }
  ]
});

module.exports = Donor;
