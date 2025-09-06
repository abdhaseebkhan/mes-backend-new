// routes/announcementRoutes.js
const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcementController');

// Get all announcements
router.get('/', announcementController.getAllAnnouncements);

// Get single announcement by ID
router.get('/:id', announcementController.getAnnouncementById);

// Create a new announcement
router.post('/', announcementController.createAnnouncement);

// Update an announcement by ID
router.put('/:id', announcementController.updateAnnouncement);

// Delete an announcement by ID
router.delete('/:id', announcementController.deleteAnnouncement);

module.exports = router;
