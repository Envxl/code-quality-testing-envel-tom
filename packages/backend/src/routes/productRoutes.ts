const express = require('express');
export {};
const router = express.Router();
const productController = require('../controllers/productController');
const auth = require('../middleware/auth');

router.get('/products', auth, productController.getAllProducts);
router.post('/products', auth, productController.createProduct);
router.get('/products/:id', auth, productController.getProduct);
router.patch('/products/:id/stock', auth, productController.updateStock);

router.use((error, request, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Something went wrong!' });
});

module.exports = router;
