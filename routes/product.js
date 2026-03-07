const express = require('express');
const router = express.Router();

const productController = require('../controllers/product');
const { verify, verifyAdmin } = require('../auth');

// GET all products
router.get('/all', verify, verifyAdmin, productController.getAllProducts);

// GET active products
router.get('/active', productController.getActiveProducts);

// SEARCH BY NAME
router.post('/search-by-name', productController.searchByName);

// SEARCH BY PRICE
router.post('/search-by-price', productController.searchByPrice);

// GET single product
router.get('/:productId', productController.getProduct);

// ADD product
router.post('/', verify, verifyAdmin, productController.addProduct);

// UPDATE product
router.patch('/:productId/update', verify, verifyAdmin, productController.updateProduct);

// ARCHIVE product
router.patch('/:productId/archive', verify, verifyAdmin, productController.archiveProduct);

// ACTIVATE product
router.patch('/:productId/activate', verify, verifyAdmin, productController.activateProduct);

module.exports = router;