const express = require('express');
const { registerDonor, getDonors, getDonorById, updateDonor, deleteDonor } = require('../controllers/donorController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { validate, schemas } = require('../middleware/validateMiddleware');

const router = express.Router();

router.route('/')
    .get(getDonors)
    .post(optionalAuth, validate(schemas.donorRegister), registerDonor);

router.route('/:id')
    .get(getDonorById)
    .patch(protect, updateDonor)
    .delete(protect, deleteDonor);

module.exports = router;
