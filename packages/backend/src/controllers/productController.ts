import type { Request, Response } from 'express';
import type { RunResult } from 'sqlite3';
import database_ from '../db/database';

interface DatabaseApi {
  getDb: () => import('sqlite3').Database;
}

interface ProductInput {
  name: string;
  price: number;
  stock: number;
}

const databaseApi: DatabaseApi = database_;

interface ProductRow {
  id: number;
  name: string;
  price: number;
  stock: number;
  cheaperCount?: number;
  avgPrice?: number;
}

interface CountRow {
  total: number;
}

export const getAllProducts = (_request: Request, res: Response): void => {
  const database = databaseApi.getDb();

  database.all<ProductRow>('SELECT * FROM products', [], function (error: Error | null, products: ProductRow[]) {
    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    const productsWithDetails: ProductRow[] = [];

    const enrichProducts = async (): Promise<void> => {
      for (const product of products) {
        await new Promise<void>((resolve) => {
          database.get<CountRow>(
            'SELECT COUNT(*) as total FROM products WHERE price <= ?',
            [product.price],
            (error_: Error | null, result?: CountRow) => {
              if (!error_) product.cheaperCount = result?.total ?? 0;
              resolve();
            }
          );
        });

        await new Promise<void>((resolve) => {
          database.get<{ avg: number | null }>(
            'SELECT AVG(price) as avg FROM products',
            [],
            (error_: Error | null, result?: { avg: number | null }) => {
              if (!error_) product.avgPrice = result?.avg ?? 0;
              resolve();
            }
          );
        });

        productsWithDetails.push(product);
      }

      res.json({ data: productsWithDetails, message: 'success' });
    };

    void enrichProducts();
  });
};

export const createProduct = (request: Request<Record<string, string>, unknown, ProductInput>, res: Response): void => {
  const { name, price, stock } = request.body;
  const database = databaseApi.getDb();

  database.run(
    `INSERT INTO products (name, price, stock) VALUES (?, ?, ?)`,
    [name, price, stock],
    function (this: RunResult, error: Error | null) {
      if (error) {
        console.error(error);
        res.status(500).json({ error: 'Error creating product' });
        return;
      }
      res.status(201).json({
        id: this.lastID,
        name,
        price,
        stock
      });
    }
  );
};

export const getProduct = (request: Request<{ id: string }>, res: Response): void => {
  const id = request.params.id;
  const database = databaseApi.getDb();

  database.get<ProductRow>('SELECT * FROM products WHERE id = ?', [id], (error: Error | null, result?: ProductRow) => {
    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }
    res.json({
      data: result,
      message: 'success'
    });
  });
};

export const updateStock = (
  request: Request<{ id: string }, unknown, Pick<ProductInput, 'stock'>>,
  res: Response
): void => {
  const { id } = request.params;
  const { stock } = request.body;
  const database = databaseApi.getDb();

  database.run(
    `UPDATE products SET stock = ? WHERE id = ?`,
    [stock, id],
    function (this: RunResult, error: Error | null) {
      if (error) {
        res.status(500).json({ error: 'Failed to update stock' });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }
      res.json({ success: true });
    }
  );
};
