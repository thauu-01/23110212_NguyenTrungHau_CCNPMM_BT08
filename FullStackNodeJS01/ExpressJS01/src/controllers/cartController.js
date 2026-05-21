const { getCartService, addToCartService, updateCartItemService, removeFromCartService, clearCartService } = require('../services/cartService');

const getCart = async (req, res) => {
  const userId = req.user.id;
  if (!userId) return res.status(401).json({ EC: 1, EM: "Unauthorized" });

  const result = await getCartService(userId);
  return res.status(200).json(result);
};

const addToCart = async (req, res) => {
  const userId = req.user.id;
  if (!userId) return res.status(401).json({ EC: 1, EM: "Unauthorized" });

  const { productId, quantity, price, name, image } = req.body;
  if (!productId || !quantity || !price) {
    return res.status(400).json({ EC: 1, EM: "Missing required fields" });
  }

  const productData = { productId, quantity, price, name, image };
  const result = await addToCartService(userId, productData);
  return res.status(200).json(result);
};

const updateCartItem = async (req, res) => {
  const userId = req.user.id;
  if (!userId) return res.status(401).json({ EC: 1, EM: "Unauthorized" });

  const { productId } = req.params;
  const { quantity } = req.body;
  
  if (quantity === undefined) return res.status(400).json({ EC: 1, EM: "Quantity is required" });

  const result = await updateCartItemService(userId, productId, quantity);
  return res.status(200).json(result);
};

const removeFromCart = async (req, res) => {
  const userId = req.user.id;
  if (!userId) return res.status(401).json({ EC: 1, EM: "Unauthorized" });

  const { productId } = req.params;
  const result = await removeFromCartService(userId, productId);
  return res.status(200).json(result);
};

const clearCart = async (req, res) => {
  const userId = req.user.id;
  if (!userId) return res.status(401).json({ EC: 1, EM: "Unauthorized" });

  const result = await clearCartService(userId);
  return res.status(200).json(result);
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
};