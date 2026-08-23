require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const connectDB = require('./config/db');

const products = [
  {
    name: 'iPhone 15 Pro',
    description: 'The latest iPhone with a titanium design, advanced camera system, and the ultra-powerful A17 Pro chip.',
    price: 999.99,
    imageUrl: '/images/iphone.jpg',
    category: 'Electronics',
    countInStock: 10,
  },
  {
    name: 'Wireless Noise-Canceling Headphones',
    description: 'Experience premium sound quality with active noise cancellation and up to 40 hours of battery life.',
    price: 199.99,
    imageUrl: '/images/headphones.jpg',
    category: 'Electronics',
    countInStock: 15,
  },
  {
    name: 'Mechanical Gaming Keyboard',
    description: 'Tactile mechanical keyboard with customizable RGB backlighting, mechanical red switches, and full key anti-ghosting.',
    price: 129.99,
    imageUrl: '/images/keyboard.jpg',
    category: 'Electronics',
    countInStock: 25,
  },
  {
    name: 'UltraWide Gaming Monitor',
    description: '34-inch curved ultra-wide gaming monitor with 144Hz refresh rate, 1ms response time, and HDR 400 support.',
    price: 449.99,
    imageUrl: '/images/monitor.jpg',
    category: 'Electronics',
    countInStock: 5,
  },
  {
    name: 'Vintage Leather Jacket',
    description: 'Classic brown leather jacket crafted from premium full-grain leather, featuring a comfortable inner lining.',
    price: 149.99,
    imageUrl: '/images/jacket.jpg',
    category: 'Apparel',
    countInStock: 8,
  },
  {
    name: 'Minimalist Sneakers',
    description: 'Comfortable, stylish, and sustainable sneakers designed for everyday wear and casual style.',
    price: 79.99,
    imageUrl: '/images/sneakers.jpg',
    category: 'Apparel',
    countInStock: 20,
  },
  {
    name: 'Slim Fit Denim Jeans',
    description: 'Classic blue slim fit jeans made from comfortable stretch denim, built for durability and everyday wear.',
    price: 49.99,
    imageUrl: '/images/jeans.jpg',
    category: 'Apparel',
    countInStock: 15,
  },
  {
    name: 'Hoodie Sweatshirt',
    description: 'Ultra-soft cotton-blend hoodie featuring a spacious front kangaroo pocket and adjustable drawstring hood.',
    price: 34.99,
    imageUrl: '/images/hoodie.jpg',
    category: 'Apparel',
    countInStock: 30,
  },
  {
    name: 'Smart Watch Series 9',
    description: 'Track your health, fitness, and daily notifications with a sleek design and always-on display.',
    price: 329.99,
    imageUrl: '/images/watch.jpg',
    category: 'Accessories',
    countInStock: 12,
  },
  {
    name: 'Handcrafted Leather Wallet',
    description: 'Slim, durable leather wallet with RFID blocking technology and multiple card slots.',
    price: 29.99,
    imageUrl: '/images/wallet.jpg',
    category: 'Accessories',
    countInStock: 30,
  },
  {
    name: 'Classic Aviator Sunglasses',
    description: 'Iconic aviator sunglasses with polarized UV400 lenses and a lightweight, durable gold metal frame.',
    price: 59.99,
    imageUrl: '/images/sunglasses.jpg',
    category: 'Accessories',
    countInStock: 18,
  },
  {
    name: 'Waterproof Travel Backpack',
    description: 'Spacious, water-resistant travel backpack featuring multiple pockets and a dedicated padded 15-inch laptop compartment.',
    price: 49.99,
    imageUrl: '/images/backpack.jpg',
    category: 'Accessories',
    countInStock: 14,
  },
];

const seedData = async () => {
  try {
    await connectDB();
    await Product.deleteMany({});
    console.log('Existing products cleared.');
    await Product.insertMany(products);
    console.log('Dummy products seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding data: ${error.message}`);
    process.exit(1);
  }
};

seedData();
