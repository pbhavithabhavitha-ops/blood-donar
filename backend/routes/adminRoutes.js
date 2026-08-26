const express = require('express');
const { getDashboardStats, getUsers, updateUserStatus } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// All routes here are protected and require admin role
router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.patch('/users/:id/status', updateUserStatus);

// Admins also manage requests
const { getRequests, updateRequest } = require('../controllers/bloodRequestController');
router.get('/requests', getRequests);
router.patch('/requests/:id/status', updateRequest); // Handled similarly

module.exports = router;
