const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
router.post('/', protect, async (req, res) => {
  const { orderItems, shippingAddress, phone } = req.body;

  if (!orderItems || orderItems.length === 0) {
    return res.status(400).json({ message: 'No order items' });
  }

  if (!shippingAddress || !phone) {
    return res.status(400).json({ message: 'Shipping address and phone are required' });
  }

  try {
    const checkedOrderItems = [];
    let totalPrice = 0;

    // Validate items and calculate total price on the backend
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ message: `Product with id ${item.product} not found` });
      }

      if (product.countInStock < item.qty) {
        return res.status(400).json({ message: `Insufficient stock for product: ${product.name}` });
      }

      // Decrement stock
      product.countInStock -= item.qty;
      await product.save();

      checkedOrderItems.push({
        name: product.name,
        qty: item.qty,
        price: product.price,
        product: product._id,
      });

      totalPrice += product.price * item.qty;
    }

    const order = new Order({
      user: req.user._id,
      orderItems: checkedOrderItems,
      shippingAddress,
      phone,
      totalPrice,
    });

    const createdOrder = await order.save();
    return res.status(201).json(createdOrder);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
router.get('/myorders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
