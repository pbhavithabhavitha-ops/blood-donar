const express = require('express');
const { createRequest, getRequests, getRequestById, updateRequest, cancelRequest } = require('../controllers/bloodRequestController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { validate, schemas } = require('../middleware/validateMiddleware');

const router = express.Router();

router.route('/')
    .get(getRequests)
    .post(optionalAuth, validate(schemas.bloodRequestCreate), createRequest);

router.route('/:id')
    .get(getRequestById)
    .patch(protect, updateRequest);

router.patch('/:id/cancel', protect, cancelRequest);

module.exports = router;
