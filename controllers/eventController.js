const { default: mongoose } = require('mongoose');
const Event = require('../models/Event');
const fs = require('fs');
const path = require('path');
const csvWriter = require('csv-writer').createObjectCsvWriter;

const createEvent = async (req, res) => {
  try {
    const { name, date, capacity } = req.body;

    const event = new Event({
      name,
      date,
      capacity,
      createdBy: req.user._id
    });

    await event.save();
    
    // Populate createdBy field with user details
    await event.populate('createdBy', 'name email');

    res.status(201).json({
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating event', error: error.message });
  }
};

const getEvents = async (req, res) => {
  try {
    const { start, end, page = 1, limit = 10 } = req.query;
    
    let filter = {};
    
    // Date range filtering
    if (start && end) {
      filter.date = {
        $gte: new Date(start),
        $lte: new Date(end)
      };
    } else if (start) {
      filter.date = { $gte: new Date(start) };
    } else if (end) {
      filter.date = { $lte: new Date(end) };
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const events = await Event.find(filter)
      .populate('createdBy', 'name email')
      .sort({ date: 1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Event.countDocuments(filter);

    res.json({
      events,
      pagination: {
        current: pageNum,
        pages: Math.ceil(total / limitNum),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching events', error: error.message });
  }
};

const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, date, capacity } = req.body;

     // Check if ID is valid
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID format",
      });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is the creator or admin
    if (event.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this event' });
    }

    // Update event
    if (name) event.name = name;
    if (date) event.date = date;
    if (capacity) {
      // Adjust available seats if capacity changes
      const seatDifference = capacity - event.capacity;
      event.capacity = capacity;
      event.availableSeats = Math.max(0, event.availableSeats + seatDifference);
    }

    await event.save();
    await event.populate('createdBy', 'name email');

    res.json({
      message: 'Event updated successfully',
      event
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating event', error: error.message });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is the creator or admin
    if (event.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this event' });
    }

    await Event.findByIdAndDelete(id);

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting event', error: error.message });
  }
};

const exportBookings = async (req, res) => {
  try {
    const events = await Event.find().populate('createdBy', 'name email');

    // Create temp directory if it doesn't exist
    const tempDir = path.join(__dirname, '../temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const filePath = path.join(tempDir, 'events.csv');
    
    const csv = csvWriter({
      path: filePath,
      header: [
        { id: 'name', title: 'Event Name' },
        { id: 'date', title: 'Date' },
        { id: 'capacity', title: 'Total Capacity' },
        { id: 'availableSeats', title: 'Available Seats' },
        { id: 'bookedSeats', title: 'Booked Seats' },
        { id: 'creator', title: 'Created By' },
        { id: 'creatorEmail', title: 'Creator Email' }
      ]
    });

    const records = events.map(event => ({
      name: event.name,
      date: event.date.toISOString().split('T')[0],
      capacity: event.capacity,
      availableSeats: event.availableSeats,
      bookedSeats: event.capacity - event.availableSeats,
      creator: event.createdBy.name,
      creatorEmail: event.createdBy.email
    }));

    await csv.writeRecords(records);

    // Set headers for file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=events.csv');

    // Stream the file to response
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

    // Clean up the file after sending
    fileStream.on('end', () => {
      fs.unlinkSync(filePath);
    });

    fileStream.on('error', (error) => {
      console.error('Error streaming file:', error);
      res.status(500).json({ message: 'Error exporting file' });
    });

  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ 
      message: 'Error exporting bookings', 
      error: error.message 
    });
  }
};

module.exports = {
  createEvent,
  getEvents,
  updateEvent,
  deleteEvent,
  exportBookings
};