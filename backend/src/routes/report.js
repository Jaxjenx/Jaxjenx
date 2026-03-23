const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const reportController = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post('/',
  authenticate,
  [body('reason').notEmpty().isLength({ max: 500 })],
  validate,
  reportController.createReport
);

module.exports = router;
