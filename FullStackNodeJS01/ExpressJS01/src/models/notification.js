const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'order' },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

const Notification = mongoose.model('notification', notificationSchema);
module.exports = Notification;
