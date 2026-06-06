const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: { type: String, default: 'user' },
  loyaltyPoints: { type: Number, default: 0 },
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'product' }],
  viewedProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'product' }],
}, { timestamps: true });

const User = mongoose.model('user', userSchema);

module.exports = User;
