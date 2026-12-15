import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useProductStore } from '../store/productStore';

const FORM_INPUT =
  'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-blue-600 focus:outline-none focus:ring-[3px] focus:ring-blue-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-950';

const AddProduct = () => {
  const addProduct = useProductStore((state) => state.addProduct);
  const loading = useProductStore((state) => state.loading);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !price || !stock) {
      setError('All fields are required!');
      return;
    }

    try {
      setError('');
      await addProduct({
        name,
        price,
        stock
      });
      navigate('/products');
    } catch (error_) {
      setError(error_.response?.data?.error || 'Failed to create product');
      console.error('Error creating product:', error_);
    }
  };

  return (
    <div
      className="
        mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6
        shadow-sm transition-colors
        dark:border-slate-800 dark:bg-slate-900
      "
    >
      <h2 className="mb-5 text-center">Add New Product</h2>

      {error && (
        <div
          className="
            mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm
            text-red-600
            dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400
          "
        >
          {error}
        </div>
      )}

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <input
          className={FORM_INPUT}
          onChange={(e) => setName(e.target.value)}
          placeholder="Product Name"
          type="text"
          value={name}
        />

        <input
          className={FORM_INPUT}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price"
          type="number"
          value={price}
        />

        <input
          className={FORM_INPUT}
          onChange={(e) => setStock(e.target.value)}
          placeholder="Stock"
          type="number"
          value={stock}
        />

        <div className="flex gap-3 pt-1">
          <button
            className="
              inline-flex min-h-11 flex-1 cursor-pointer items-center
              justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium
              text-white transition-colors
              hover:bg-red-700
              disabled:cursor-not-allowed disabled:opacity-60
              dark:hover:bg-red-500
            "
            disabled={loading}
            onClick={() => navigate('/products')}
            type="button"
          >
            Cancel
          </button>

          <button
            className="
              inline-flex min-h-11 flex-1 cursor-pointer items-center
              justify-center rounded-lg bg-green-600 px-4 py-2 text-sm
              font-medium text-white transition-colors
              hover:bg-green-700
              disabled:cursor-not-allowed disabled:opacity-60
              dark:hover:bg-green-500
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
