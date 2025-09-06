// routes/contactRoutes.js
const express = require('express');
const router = express.Router();
const contactController = require('../controllers/ContactController');

// Public Route - Send Inquiry
router.post('/inquiry', contactController.sendInquiry);

// Admin Routes - Manage Inquiries
router.get('/inquiries', contactController.getAllInquiries);
router.get('/inquiries/:id', contactController.getInquiryById);
router.delete('/inquiries/:id', contactController.deleteInquiry);

// Map (Google Maps API Integration)
router.get('/map', (req, res) => {
  res.json({
    message: 'Google Maps Integration',
    mapLink: `https://www.google.com/maps?q=Mumtaz+Education+System`, // Customize with your school location
  });
});

module.exports = router;
