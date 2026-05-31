const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  salePrice: Number,
  category: String,
  brand: { type: String, enum: ['Nike', 'Adidas'] },
  images: [String],
  stock: Number,
  sold: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  rating: { type: Number, default: 5 },
  reviewCount: { type: Number, default: 0 },
  buyerCount: { type: Number, default: 0 },
  isNew: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  isPromotion: { type: Boolean, default: false },
  tags: [String],
  relatedProducts: [mongoose.Schema.Types.ObjectId],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Product = mongoose.model('product', productSchema);

module.exports = Product;
