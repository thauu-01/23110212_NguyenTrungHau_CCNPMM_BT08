const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code:            { type: String, required: true, unique: true, uppercase: true, trim: true },
  type:            { type: String, enum: ['percent', 'fixed'], required: true },
  value:           { type: Number, required: true },          // percent (10 = 10%) or fixed ($10)
  minOrderAmount:  { type: Number, default: 0 },              // minimum order to apply
  maxDiscount:     { type: Number, default: null },           // cap for percent coupons
  usageLimit:      { type: Number, default: 1 },              // how many times it can be used total
  usedCount:       { type: Number, default: 0 },
  isActive:        { type: Boolean, default: true },
  expiryDate:      { type: Date, required: true },
  userId:          { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null }, // null = public
  isSystemGenerated: { type: Boolean, default: false },       // auto-generated from review reward
}, { timestamps: true });

const Coupon = mongoose.model('coupon', couponSchema);
module.exports = Coupon;
