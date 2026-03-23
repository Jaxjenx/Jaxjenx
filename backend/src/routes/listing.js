const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const listingController = require('../controllers/listingController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/', authenticate, listingController.getListings);
router.get('/:id', authenticate, listingController.getListing);

router.post('/',
  authenticate,
  [
    body('category').isIn(['okey', 'halisaha', 'cay', 'sohbet', 'muhabbet', 'diger']).withMessage('Geçerli bir kategori seçin'),
    body('title').isLength({ min: 5, max: 200 }).withMessage('Başlık 5-200 karakter olmalı'),
    body('event_date').isISO8601().withMessage('Geçerli bir tarih girin'),
    body('max_participants').isInt({ min: 2, max: 100 }).withMessage('Katılımcı sayısı 2-100 arasında olmalı'),
  ],
  validate,
  listingController.createListing
);

router.put('/:id', authenticate, listingController.updateListing);
router.delete('/:id', authenticate, listingController.deleteListing);

module.exports = router;
