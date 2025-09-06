// controllers/contactController.js
const Contact = require('../models/Contact');

// Send a new inquiry message
exports.sendInquiry = async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    const newInquiry = await Contact.create({ name, email, phone, message });
    res.status(201).json({
      message: 'Your inquiry has been sent successfully.',
      data: newInquiry,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to send inquiry.',
      error,
    });
  }
};

// Get all inquiries (Admin use)
exports.getAllInquiries = async (req, res) => {
  try {
    const inquiries = await Contact.find().sort({ createdAt: -1 });
    res.status(200).json(inquiries);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch inquiries.',
      error,
    });
  }
};

// Get a single inquiry by ID
exports.getInquiryById = async (req, res) => {
  try {
    const inquiry = await Contact.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }
    res.status(200).json(inquiry);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch inquiry.',
      error,
    });
  }
};

// Delete an inquiry (Admin use)
exports.deleteInquiry = async (req, res) => {
  try {
    const deletedInquiry = await Contact.findByIdAndDelete(req.params.id);
    if (!deletedInquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }
    res.status(200).json({ message: 'Inquiry deleted successfully' });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to delete inquiry.',
      error,
    });
  }
};
