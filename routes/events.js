const express = require('express');
const {
  createEvent,
  getEvents,
  updateEvent,
  deleteEvent,
  exportBookings
} = require('../controllers/eventController');
const { auth, adminAuth } = require('../middleware/auth');
const { generalLimiter } = require('../middleware/rateLimit');

const router = express.Router();

router.use(generalLimiter);

router.get('/', getEvents);
router.get('/export', auth, adminAuth, exportBookings);
router.post('/', auth, adminAuth, createEvent);
router.put('/:id', auth, adminAuth, updateEvent);
router.delete('/:id', auth, adminAuth, deleteEvent);

module.exports = router;