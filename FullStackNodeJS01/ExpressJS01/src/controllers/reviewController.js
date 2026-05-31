const {
  createReviewService,
  getProductReviewsService,
  getUserReviewsService
} = require('../services/reviewService');

const createReview = async (req, res) => {
  const userId = req.user.id;
  const { orderId, productId, rating, comment } = req.body;
  if (!orderId || !productId || !rating) {
    return res.status(400).json({ EC: -1, EM: 'orderId, productId và rating là bắt buộc', DT: null });
  }
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ EC: -1, EM: 'Rating phải từ 1 đến 5', DT: null });
  }
  const result = await createReviewService(userId, orderId, productId, Number(rating), comment || '');
  return res.status(result.EC === 0 ? 201 : 400).json(result);
};

const getProductReviews = async (req, res) => {
  const { productId } = req.params;
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 5;
  const result = await getProductReviewsService(productId, page, limit);
  return res.status(200).json(result);
};

const getUserReviews = async (req, res) => {
  const userId = req.user.id;
  const result = await getUserReviewsService(userId);
  return res.status(200).json(result);
};

module.exports = { createReview, getProductReviews, getUserReviews };
