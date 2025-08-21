const express = require('express');
const router = express.Router();
const { getChatResponse } = require('../controllers/chatgptController');

router.post('/', getChatResponse);

module.exports = router;