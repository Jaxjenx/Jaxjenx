const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { authenticate } = require('../middleware/auth');

router.get('/my', authenticate, requestController.getMyRequests);
router.post('/listing/:listingId', authenticate, requestController.sendRequest);
router.get('/listing/:listingId', authenticate, requestController.getListingRequests);
router.put('/:requestId/respond', authenticate, requestController.respondToRequest);

module.exports = router;
