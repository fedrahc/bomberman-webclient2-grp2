const express = require('express');
const { Round } = require('./database');

const router = express.Router();

router.get('/scores', async (req, res) => {
  try {
    const scores = await Round.aggregate([
      { $match: { mode: 'multi', rankedWinner: { $type: 'string' } } },
      { $group: { _id: '$rankedWinner', victoires: { $sum: 1 } } },
      { $sort: { victoires: -1, _id: 1 } },
      { $project: { _id: 0, pseudo: '$_id', victoires: 1 } }
    ]);
    res.json(scores);
  } catch (error) {
    console.error('Lecture du classement impossible', error.message);
    res.status(503).json({ erreur: 'Classement temporairement indisponible' });
  }
});

module.exports = router;
