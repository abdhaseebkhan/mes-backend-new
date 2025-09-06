// controllers/announcementController.js
const Announcement = require('../models/Announcement');

// Get All Announcements
exports.getAllAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find();
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ error: 'Server Error' });
  }
};

// Get Announcement by ID
exports.getAnnouncementById = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) return res.status(404).json({ error: 'Announcement not found' });
    res.json(announcement);
  } catch (err) {
    res.status(500).json({ error: 'Server Error' });
  }
};

// controllers/announcementController.js

exports.createAnnouncement = async (req, res) => {
  try {
    const { title, description, date, category, createdBy } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ message: 'Title and Description are required.' });
    }

    const announcement = new Announcement({ title, description, date, category, createdBy });
    await announcement.save();

    res.status(201).json({ message: 'Announcement created', announcement });
  } catch (error) {
    console.error('Error creating announcement:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Update Announcement
exports.updateAnnouncement = async (req, res) => {
  const { title, content, date } = req.body;
  try {
    const updatedAnnouncement = await Announcement.findByIdAndUpdate(
      req.params.id,
      { title, content, date },
      { new: true }
    );
    if (!updatedAnnouncement) return res.status(404).json({ error: 'Announcement not found' });
    res.json(updatedAnnouncement);
  } catch (err) {
    res.status(500).json({ error: 'Server Error' });
  }
};

// Delete Announcement
exports.deleteAnnouncement = async (req, res) => {
  try {
    const deletedAnnouncement = await Announcement.findByIdAndDelete(req.params.id);
    if (!deletedAnnouncement) return res.status(404).json({ error: 'Announcement not found' });
    res.json({ message: 'Announcement deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server Error' });
  }
};
