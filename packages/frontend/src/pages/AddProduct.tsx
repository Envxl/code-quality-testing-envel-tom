import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { useProductStore } from '../store/productStore';

const AddProduct = () => {
  const addProduct = useProductStore((state) => state.addProduct);
  const loading = useProductStore((state) => state.loading);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name || !price || !stock) {
      setError('All fields are required!');
      return;
    }

    try {
      setError('');
      await addProduct({ name, price, stock });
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
      <form className="flex flex-col gap-4" onSubmit={(event) => void handleSubmit(event)}>
        <input onChange={(event) => setName(event.target.value)} placeholder="Product Name" type="text" value={name} />
        <input onChange={(event) => setPrice(event.target.value)} placeholder="Price" type="number" value={price} />
        <input onChange={(event) => setStock(event.target.value)} placeholder="Stock" type="number" value={stock} />
        <div
          className="
          flex flex-col gap-3
          sm:flex-row
        "
        >
          <button
            className="
            flex-1 rounded bg-red-500 px-4 py-2 text-white transition
            hover:bg-red-600
          "
            onClick={() => navigate('/products')}
            type="button"
          >
            Cancel
          </button>
          <button
            className="
            flex-1 rounded bg-blue-600 px-4 py-2 text-white transition
            hover:bg-blue-700
          "
            disabled={loading}
            type="submit"
          >
            {loading ? 'Adding...' : 'Add Product'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
