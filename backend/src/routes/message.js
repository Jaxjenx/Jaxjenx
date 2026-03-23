const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const messageController = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');
const { messageLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');

router.get('/rooms', authenticate, messageController.getRooms);
router.get('/rooms/:roomId/members', authenticate, messageController.getRoomMembers);
router.get('/rooms/:roomId', authenticate, messageController.getMessages);
router.post('/rooms/:roomId',
  authenticate,
  messageLimiter,
  [body('content').notEmpty().isLength({ max: 2000 })],
  validate,
  messageController.sendMessage
);

module.exports = router;
