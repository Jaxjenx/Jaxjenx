const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const profileController = require('../controllers/profileController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');

router.get('/:userId', authenticate, profileController.getProfile);
router.get('/:userId/listings', authenticate, profileController.getUserListings);

router.put('/me',
  authenticate,
  [
    body('username').optional().isLength({ min: 3, max: 50 }).matches(/^[a-zA-Z0-9_]+$/),
    body('age').optional().isInt({ min: 13, max: 120 }),
    body('gender').optional().isIn(['male', 'female', 'other']),
  ],
  validate,
  profileController.updateProfile
);

router.post('/me/avatar',
  authenticate,
  upload.single('avatar'),
  profileController.uploadAvatar
);

router.post('/:userId/rate',
  authenticate,
  [
    body('score').isInt({ min: 1, max: 5 }).withMessage('Puan 1-5 arasında olmalı'),
  ],
  validate,
  profileController.rateUser
);

module.exports = router;
