const Cart = require('../models/cart');
const getCartService = async (userId) => {
  try {
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = await Cart.create({ userId, items: [] });
    }
    return { EC: 0, DT: cart, EM: "Success" };
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Error fetching cart" };
  }
};
const addToCartService = async (userId, productData) => {
  try {
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }
    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productData.productId);
    
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += productData.quantity;
    } else {
      cart.items.push(productData);
    }
    
    await cart.save();
    return { EC: 0, DT: cart, EM: "Added to cart" };
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Error adding to cart" };
  }
};
const updateCartItemService = async (userId, productId, quantity) => {
  try {
    let cart = await Cart.findOne({ userId });
    if (!cart) return { EC: -1, DT: null, EM: "Cart not found" };
    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
    if (itemIndex > -1) {
      if (quantity <= 0) {
        cart.items.splice(itemIndex, 1);
      } else {
        cart.items[itemIndex].quantity = quantity;
      }
      await cart.save();
      return { EC: 0, DT: cart, EM: "Cart updated" };
    }
    return { EC: -1, DT: null, EM: "Item not found in cart" };
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Error updating cart" };
  }
};
const removeFromCartService = async (userId, productId) => {
  try {
    let cart = await Cart.findOne({ userId });
    if (!cart) return { EC: -1, DT: null, EM: "Cart not found" };
    cart.items = cart.items.filter(item => item.productId.toString() !== productId);
    await cart.save();
    return { EC: 0, DT: cart, EM: "Item removed from cart" };
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Error removing from cart" };
  }
};
const clearCartService = async (userId) => {
  try {
    let cart = await Cart.findOne({ userId });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    return { EC: 0, DT: cart, EM: "Cart cleared" };
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Error clearing cart" };
  }
};
module.exports = {
  getCartService,
  addToCartService,
  updateCartItemService,
  removeFromCartService,
  clearCartService
};