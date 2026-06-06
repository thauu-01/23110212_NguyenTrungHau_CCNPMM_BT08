const { 
  createOrderService, 
  getOrderHistoryService, 
  getOrderByIdService, 
  cancelOrderService, 
  updateOrderStatusService 
} = require('../services/orderService');

const createOrder = async (req, res) => {
  const userId = req.user.id;
  const { shippingAddress, couponCode, usePoints, productIds } = req.body;

  if (!shippingAddress) {
    return res.status(400).json({ EC: 1, EM: "Shipping address is required" });
  }

  const result = await createOrderService(userId, shippingAddress, couponCode || null, usePoints || 0, productIds || null);
  
  if (result && result.EC === 0 && result.DT) {
    try {
      const io = req.app.get('io');
      const Product = require('../models/product');
      for (const item of result.DT.items) {
        const prod = await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: -item.quantity }
        }, { new: true });
        if (prod && io) {
          io.emit('product-stock-updated', {
            productId: prod._id,
            stock: prod.stock
          });
        }
      }
    } catch (err) {
      console.error('Error updating and emitting stock:', err);
    }
  }

  return res.status(200).json(result);
};

const getOrderHistory = async (req, res) => {
  const userId = req.user.id;
  const result = await getOrderHistoryService(userId);
  return res.status(200).json(result);
};

const getOrderById = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const result = await getOrderByIdService(userId, id);
  return res.status(200).json(result);
};

const cancelOrder = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { reason } = req.body;
  const result = await cancelOrderService(userId, id, reason);
  return res.status(200).json(result);
};

const updateOrderStatus = async (req, res) => {
  // Normally this would require admin role check
  const { id } = req.params;
  const { status } = req.body;
  if (!status) return res.status(400).json({ EC: 1, EM: "Status is required" });

  const result = await updateOrderStatusService(id, status);
  return res.status(200).json(result);
};

module.exports = {
  createOrder,
  getOrderHistory,
  getOrderById,
  cancelOrder,
  updateOrderStatus
};