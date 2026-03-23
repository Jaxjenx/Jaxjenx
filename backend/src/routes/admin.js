const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.use(authenticate, requireAdmin);

router.get('/stats', adminController.getStats);

router.get('/users', adminController.getUsers);
router.post('/users/:userId/ban', adminController.banUser);
router.post('/users/:userId/unban', adminController.unbanUser);
router.post('/users/:userId/suspend', adminController.suspendUser);
router.post('/users/:userId/verify', adminController.verifyUser);

router.get('/listings', adminController.getListings);
router.delete('/listings/:listingId', adminController.deleteListing);

router.get('/reports', adminController.getReports);
router.put('/reports/:reportId', adminController.resolveReport);

module.exports = router;
