const mongoose = require('mongoose');

const adminNotificationSchema = new mongoose.Schema({
  type: { 
    type: String, 
    enum: ['order', 'review', 'cancellation'], 
    required: true 
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  referenceId: { type: mongoose.Schema.Types.ObjectId, required: true },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

const AdminNotification = mongoose.model('adminNotification', adminNotificationSchema);
module.exports = AdminNotification;
