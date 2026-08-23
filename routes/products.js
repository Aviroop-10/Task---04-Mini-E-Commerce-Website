const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// @desc    Get all products (optional filter by category)
// @route   GET /api/products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const category = req.query.category;
    const query = category ? { category } : {};
    const products = await Product.find(query);
    return res.json(products);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// @desc    Get single product details by ID
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      return res.json(product);
    } else {
      return res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    return res.status(500).json({ message: 'Invalid product ID' });
  }
});

module.exports = router;
