const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'product', required: true },
  orderId:   { type: mongoose.Schema.Types.ObjectId, ref: 'order',   required: true },
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'user',    required: true },
  rating:    { type: Number, required: true, min: 1, max: 5 },
  comment:   { type: String, default: '' },
  isRewarded:  { type: Boolean, default: false },
  rewardType:  { type: String, enum: ['points', 'coupon'], default: 'points' },
  rewardValue: { type: Number, default: 0 }, // points added OR coupon discount %
}, { timestamps: true });

// One review per user per product per order
reviewSchema.index({ productId: 1, orderId: 1, userId: 1 }, { unique: true });

const Review = mongoose.model('review', reviewSchema);
module.exports = Review;
