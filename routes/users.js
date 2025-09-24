const express = require('express');
const { auth } = require('../middleware/auth');
const { generalLimiter } = require('../middleware/rateLimit');

const router = express.Router();

router.use(generalLimiter);
router.use(auth);

module.exports = router;