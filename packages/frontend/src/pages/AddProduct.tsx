import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { createProduct } from '../services/api';

const AddProduct = () => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name || !price || !stock) {
      setError('All fields are required!');
      return;
    }

    try {
      await createProduct({
        name,
        price,
        stock
      });
      navigate('/products');
    } catch (error_: unknown) {
      setError(error_ instanceof Error ? error_.message : 'Failed to create product');
      console.error('Error creating product:', error_);
    }
  };

  return (
    <div
      className="
        mx-auto max-w-md rounded-lg bg-white p-6 shadow-lg
        dark:bg-slate-900
      "
    >
      <h2 className="mb-5 text-center">Add New Product</h2>

      {error && (
        <div
          className="
            mb-3 rounded bg-red-50 p-3 text-red-700
            dark:bg-red-950 dark:text-red-200
          "
        >
          {error}
        </div>
      )}

      <form
        onSubmit={(event) => {
          void handleSubmit(event);
        }}
        className="flex flex-col gap-4"
      >
        <input
          onChange={(e) => setName(e.target.value)}
          placeholder="Product Name"
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          type="text"
          value={name}
        />

        <input
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price"
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          type="number"
          value={price}
        />

        <input
          onChange={(e) => setStock(e.target.value)}
          placeholder="Stock"
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          type="number"
          value={stock}
        />

        <div
          className="
            flex flex-col gap-3
            sm:flex-row
          "
        >
          <button
            onClick={() => navigate('/products')}
            className="
              flex-1 rounded bg-red-500 px-4 py-2 text-white transition
              hover:bg-red-600
            "
            type="button"
          >
            Cancel
          </button>

          <button
            className="
              flex-1 rounded bg-blue-600 px-4 py-2 text-white transition
              hover:bg-blue-700
            "
            type="submit"
          >
            Add Product
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
