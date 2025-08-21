const Mood = require('../models/Mood');

exports.logMood = async (req, res) => {
  try {
    const mood = new Mood({
      user: req.user, // from JWT middleware
      mood: req.body.mood,
      note: req.body.note
    });
    await mood.save();
    res.status(201).json({ message: 'Mood logged!' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to log mood.' });
  }
};

exports.getMoods = async (req, res) => {
  try {
    const moods = await Mood.find({ user: req.user }).sort({ date: -1 });
    res.json(moods);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch moods.' });
  }
};