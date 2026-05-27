const Product = require("../models/product");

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
      EC: 0,
      EM: "Success",
      DT: {
        products,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return res.status(500).json({
      EC: 1,
      EM: error.message,
      DT: null
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id).populate('relatedProducts', 'name price salePrice images');
    if (!product) {
      return res.status(404).json({
        EC: 1,
        EM: "Product not found",
        DT: null
      });
    }
    return res.status(200).json({
      EC: 0,
      EM: "Success",
      DT: product
    });
  } catch (error) {
    return res.status(500).json({
      EC: 1,
      EM: error.message,
      DT: null
    });
  }
};

const searchAndFilterProducts = async (req, res) => {
  try {
    const { keyword, brand, category, minPrice, maxPrice, isNew, isBestSeller, isPromotion, sortBy, page, limit } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 6;
    const skip = (pageNum - 1) * limitNum;
    
    let filter = {};
    
    // Search by keyword
    if (keyword) {
      filter.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
        { tags: { $in: [new RegExp(keyword, 'i')] } }
      ];
    }
    
    // Filter by brand
    if (brand) {
      filter.brand = brand;
    }
    
    // Filter by category
    if (category) {
      filter.category = category;
    }
    
    // Filter by price range
    if (minPrice || maxPrice) {
      filter.salePrice = {};
      if (minPrice) filter.salePrice.$gte = Number(minPrice);
      if (maxPrice) filter.salePrice.$lte = Number(maxPrice);
    }
    
    // Filter by attributes
    if (isNew === 'true') filter.isNew = true;
    if (isBestSeller === 'true') filter.isBestSeller = true;
    if (isPromotion === 'true') filter.isPromotion = true;
    
    // Build sort options
    let sort = { createdAt: -1 };
    if (sortBy === 'price_asc') sort = { salePrice: 1 };
    if (sortBy === 'price_desc') sort = { salePrice: -1 };
    if (sortBy === 'best_seller') sort = { sold: -1 };
    if (sortBy === 'newest') sort = { createdAt: -1 };
    
    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limitNum)
      .select("-relatedProducts");
    
    return res.status(200).json({
      EC: 0,
      EM: "Success",
      DT: {
        products,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    return res.status(500).json({
      EC: 1,
      EM: error.message,
      DT: null
    });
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
    const products = await Product.find(query)
      .skip(skip)
      .limit(limit)
      .select("-relatedProducts")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      EC: 0,
      EM: "Success",
      DT: {
        products,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return res.status(500).json({
      EC: 1,
      EM: error.message,
      DT: null
    });
  }
};

const getTopProducts = async (req, res) => {
  try {
    const bestSellers = await Product.find()
      .sort({ sold: -1 })
      .limit(10)
      .select("-relatedProducts");

    const mostViewed = await Product.find()
      .sort({ views: -1 })
      .limit(10)
      .select("-relatedProducts");

    return res.status(200).json({
      EC: 0,
      EM: "Success",
      DT: {
        bestSellers,
        mostViewed
      }
    });
  } catch (error) {
    return res.status(500).json({
      EC: 1,
      EM: error.message,
      DT: null
    });
  }
};

const getNewProducts = async (req, res) => {
  try {
    const products = await Product.find({ isNew: true }).limit(8).select("-relatedProducts");
    return res.status(200).json({
      EC: 0,
      EM: "Success",
      DT: products
    });
  } catch (error) {
    return res.status(500).json({
      EC: 1,
      EM: error.message,
      DT: null
    });
  }
};

const getBestSellerProducts = async (req, res) => {
  try {
    const products = await Product.find({ isBestSeller: true }).limit(8).select("-relatedProducts");
    return res.status(200).json({
      EC: 0,
      EM: "Success",
      DT: products
    });
  } catch (error) {
    return res.status(500).json({
      EC: 1,
      EM: error.message,
      DT: null
    });
  }
};

const getPromotionProducts = async (req, res) => {
  try {
    const products = await Product.find({ isPromotion: true }).limit(8).select("-relatedProducts");
    return res.status(200).json({
      EC: 0,
      EM: "Success",
      DT: products
    });
  } catch (error) {
    return res.status(500).json({
      EC: 1,
      EM: error.message,
      DT: null
    });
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
  getTopProducts
};
