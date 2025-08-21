const express = require('express');
const router = express.Router();
const auth = require('../utils/auth');
const { logMood, getMoods } = require('../controllers/moodController');

router.post('/log', auth, logMood);
router.get('/', auth, getMoods);

module.exports = router;