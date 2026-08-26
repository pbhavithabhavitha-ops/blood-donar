const express = require('express');
const { searchDonors } = require('../controllers/searchController');

const router = express.Router();

router.get('/donors', searchDonors);

module.exports = router;
