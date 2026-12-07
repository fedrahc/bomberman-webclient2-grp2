const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  pseudo: { type: String, required: true },
  isBot: { type: Boolean, required: true }
}, { _id: false });

const Round = mongoose.model('Round', new mongoose.Schema({
  _id: String,
  mode: { type: String, enum: ['solo', 'multi'], required: true },
  endedAt: { type: Date, required: true },
  participants: [playerSchema],
  winner: playerSchema,
  rankedWinner: String
}, { versionKey: false }));

function connectDatabase(options = {}) {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bomberman';
  return mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, ...options });
}

async function saveRound({ roundId, ...result }) {
  await Round.updateOne({ _id: roundId }, { $setOnInsert: result }, { upsert: true });
}

module.exports = { connectDatabase, saveRound, Round };
