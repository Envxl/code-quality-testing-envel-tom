import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import auth from '../middleware/auth';
import * as productController from '../controllers/productController';
const router = express.Router();

router.get('/products', auth, productController.getAllProducts);
router.post('/products', auth, productController.createProduct);
router.get('/products/:id', auth, productController.getProduct);
router.patch('/products/:id/stock', auth, productController.updateStock);

router.use((error: Error, _request: Request, res: Response, next: NextFunction): void => {
  void next;
  console.error(error);
  res.status(500).json({ error: 'Something went wrong!' });
});

export default router;
module.exports = router;
