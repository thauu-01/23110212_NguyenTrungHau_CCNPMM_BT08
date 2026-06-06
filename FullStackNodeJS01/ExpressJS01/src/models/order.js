const mongoose = require('mongoose');
const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'product', required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  name: { type: String },
  image: { type: String }
}, { _id: false });
const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true },
  originalAmount: { type: Number, default: null },    // before discount
  discountAmount: { type: Number, default: 0 },       // total discount applied
  couponCode: { type: String, default: null },
  pointsUsed: { type: Number, default: 0 },
  paymentMethod: { type: String, enum: ['COD'], default: 'COD' },
  shippingAddress: { type: String, required: true },
  status: { 
    type: Number, 
    enum: [1, 2, 3, 4, 5, 6, 7, 8], 
    default: 1 
    // 1: New Order
    // 2: Confirmed
    // 3: Preparing
    // 4: Delivering
    // 5: Delivered
    // 6: Cancelled
    // 7: Cancellation Requested
    // 8: Cancellation Rejected
  },
  cancellationRequested: { type: Boolean, default: false },
  cancellationReason: { type: String, default: null },
  cancellationRejectReason: { type: String, default: null }
}, { timestamps: true });
const Order = mongoose.model('order', orderSchema);
module.exports = Order;
