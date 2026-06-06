const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
  senderName: { type: String, required: true },
  senderRole: { type: String, enum: ['user', 'admin'], default: 'user' },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'user' }, // can be null when user sends to admin pool
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Message = mongoose.model('message', messageSchema);

module.exports = Message;
