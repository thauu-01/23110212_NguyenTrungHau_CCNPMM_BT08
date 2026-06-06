const Product = require("../models/product");
const User = require("../models/user");

const getAllProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;
    const skip = (page - 1) * limit;

    const total = await Product.countDocuments();
    const products = await Product.find()
      .skip(skip)
      .limit(limit)
      .select("-relatedProducts")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      EC: 0, EM: "Success",
      DT: { products, total, page, limit, totalPages: Math.ceil(total / limit) }
    });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id).populate('relatedProducts', 'name price salePrice images rating reviewCount buyerCount');
    if (!product) return res.status(404).json({ EC: 1, EM: "Product not found", DT: null });
    return res.status(200).json({ EC: 0, EM: "Success", DT: product });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

const searchAndFilterProducts = async (req, res) => {
  try {
    const { keyword, brand, category, minPrice, maxPrice, isNew, isBestSeller, isPromotion, sortBy, page, limit } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 6;
    const skip = (pageNum - 1) * limitNum;

    let filter = {};
    if (keyword) {
      filter.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
        { tags: { $in: [new RegExp(keyword, 'i')] } }
      ];
    }
    if (brand) filter.brand = brand;
    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.salePrice = {};
      if (minPrice) filter.salePrice.$gte = Number(minPrice);
      if (maxPrice) filter.salePrice.$lte = Number(maxPrice);
    }
    if (isNew === 'true') filter.isNew = true;
    if (isBestSeller === 'true') filter.isBestSeller = true;
    if (isPromotion === 'true') filter.isPromotion = true;

    let sort = { createdAt: -1 };
    if (sortBy === 'price_asc') sort = { salePrice: 1 };
    if (sortBy === 'price_desc') sort = { salePrice: -1 };
    if (sortBy === 'best_seller') sort = { sold: -1 };
    if (sortBy === 'newest') sort = { createdAt: -1 };

    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter).sort(sort).skip(skip).limit(limitNum).select("-relatedProducts");

    return res.status(200).json({
      EC: 0, EM: "Success",
      DT: { products, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) }
    });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 4;
    const skip = (page - 1) * limit;

    let query = {};
    if (category && category.toLowerCase() !== "all" && category !== "Tất cả") {
      query.category = category;
    }

    const total = await Product.countDocuments(query);
    const products = await Product.find(query).skip(skip).limit(limit).select("-relatedProducts").sort({ createdAt: -1 });

    return res.status(200).json({
      EC: 0, EM: "Success",
      DT: { products, total, page, limit, totalPages: Math.ceil(total / limit) }
    });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

const getTopProducts = async (req, res) => {
  try {
    const bestSellers = await Product.find().sort({ sold: -1 }).limit(10).select("-relatedProducts");
    const mostViewed = await Product.find().sort({ views: -1 }).limit(10).select("-relatedProducts");
    return res.status(200).json({ EC: 0, EM: "Success", DT: { bestSellers, mostViewed } });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

const getNewProducts = async (req, res) => {
  try {
    const products = await Product.find({ isNew: true }).limit(8).select("-relatedProducts");
    return res.status(200).json({ EC: 0, EM: "Success", DT: products });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

const getBestSellerProducts = async (req, res) => {
  try {
    const products = await Product.find({ isBestSeller: true }).limit(8).select("-relatedProducts");
    return res.status(200).json({ EC: 0, EM: "Success", DT: products });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

const getPromotionProducts = async (req, res) => {
  try {
    const products = await Product.find({ isPromotion: true }).limit(8).select("-relatedProducts");
    return res.status(200).json({ EC: 0, EM: "Success", DT: products });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

// ─────────────────────────────────────────────
// Track product view: increase view count & save to viewedProducts
// ─────────────────────────────────────────────
const trackProductView = async (req, res) => {
  try {
    const { id } = req.params;
    await Product.findByIdAndUpdate(id, { $inc: { views: 1 } });

    // Save to user's viewed history if authenticated (non-fatal if it fails)
    if (req.user?.id) {
      try {
        const user = await User.findById(req.user.id);
        if (user) {
          if (!Array.isArray(user.viewedProducts)) user.viewedProducts = [];
          user.viewedProducts = user.viewedProducts.filter(p => p && String(p) !== String(id));
          user.viewedProducts.unshift(id);
          user.viewedProducts = user.viewedProducts.slice(0, 20);
          await user.save();
        }
      } catch (historyErr) {
        console.error('Failed to save view history (non-fatal):', historyErr.message);
      }
    }

    return res.status(200).json({ EC: 0, EM: "View tracked", DT: null });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

// ─────────────────────────────────────────────
// Get similar products (same category, exclude self)
// ─────────────────────────────────────────────
const getSimilarProducts = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ EC: 1, EM: "Product not found", DT: null });

    const similar = await Product.find({
      _id: { $ne: id },
      $or: [
        { category: product.category },
        { brand: product.brand }
      ]
    })
      .limit(8)
      .select("-relatedProducts");

    return res.status(200).json({ EC: 0, EM: "Success", DT: similar });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

// ─────────────────────────────────────────────
// Toggle wishlist (add/remove)
// ─────────────────────────────────────────────
const toggleWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id: productId } = req.params;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ EC: 1, EM: "User not found", DT: null });

    const isInWishlist = user.wishlist.some(p => String(p) === String(productId));
    if (isInWishlist) {
      user.wishlist = user.wishlist.filter(p => String(p) !== String(productId));
    } else {
      user.wishlist.push(productId);
    }
    await user.save();

    return res.status(200).json({
      EC: 0,
      EM: isInWishlist ? "Đã xóa khỏi danh sách yêu thích" : "Đã thêm vào danh sách yêu thích",
      DT: { inWishlist: !isInWishlist }
    });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

// ─────────────────────────────────────────────
// Get user wishlist (full product info)
// ─────────────────────────────────────────────
const getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).populate('wishlist', 'name price salePrice images rating reviewCount sold brand category');
    if (!user) return res.status(404).json({ EC: 1, EM: "User not found", DT: null });
    return res.status(200).json({ EC: 0, EM: "Success", DT: user.wishlist });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

// ─────────────────────────────────────────────
// Get viewed products history
// ─────────────────────────────────────────────
const getViewedProducts = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).populate('viewedProducts', 'name price salePrice images rating reviewCount sold brand category');
    if (!user) return res.status(404).json({ EC: 1, EM: "User not found", DT: null });
    return res.status(200).json({ EC: 0, EM: "Success", DT: user.viewedProducts });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

// ─────────────────────────────────────────────
// Check if product is in user's wishlist
// ─────────────────────────────────────────────
const checkWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id: productId } = req.params;
    const user = await User.findById(userId).select('wishlist');
    const inWishlist = user?.wishlist?.some(p => String(p) === String(productId)) || false;
    return res.status(200).json({ EC: 0, EM: "Success", DT: { inWishlist } });
  } catch (error) {
    return res.status(500).json({ EC: 1, EM: error.message, DT: null });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  searchAndFilterProducts,
  getProductsByCategory,
  getNewProducts,
  getBestSellerProducts,
  getPromotionProducts,
  getTopProducts,
  trackProductView,
  getSimilarProducts,
  toggleWishlist,
  getWishlist,
  getViewedProducts,
  checkWishlist
};
