import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Link } from 'react-router-dom';

import { getProducts } from '../services/api';
import type { Product } from '../types';

interface ProductView extends Product {
  priceCategory: 'cheap' | 'medium' | 'expensive';
  searchableText: string;
  stockStatus: 'out' | 'low' | 'available';
}

const ProductList = () => {
  const [products, setProducts] = useState<ProductView[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceFilter, setPriceFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        const processedData: ProductView[] = data.map((item) => ({
          ...item,
          priceCategory: item.price < 50 ? 'cheap' : item.price < 100 ? 'medium' : 'expensive',
          searchableText: `${item.name.toLowerCase()} ${item.price} ${item.stock}`,
          stockStatus: item.stock === 0 ? 'out' : item.stock < 10 ? 'low' : 'available'
        }));
        setProducts(processedData);
      } catch (error_) {
        setError('Failed to load products');
        console.error(error_);
      }
    };
    void fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const searchFiltered = products.filter((product) => {
      if (!searchTerm) return true;

      const searchWords = searchTerm.toLowerCase().split(' ');

      const searchableWords = product.searchableText.split(' ');

      return searchWords.every((searchWord) =>
        searchableWords.some((word) => {
          const normalizedWord = word.toLowerCase().trim();
          const normalizedSearch = searchWord.toLowerCase().trim();

          // Levenshtein distance calculation for fuzzy matching
          const distance: number[][] = Array.from({ length: normalizedWord.length + 1 }, () =>
            Array<number>(normalizedSearch.length + 1).fill(0)
          );

          for (let index = 0; index <= normalizedWord.length; index++) {
            distance[index]![0] = index;
          }

          for (let index = 0; index <= normalizedSearch.length; index++) {
            distance[0]![index] = index;
          }

          for (let index = 1; index <= normalizedWord.length; index++) {
            for (let index_ = 1; index_ <= normalizedSearch.length; index_++) {
              const cost = normalizedWord[index - 1] === normalizedSearch[index_ - 1] ? 0 : 1;

              distance[index]![index_] = Math.min(
                distance[index - 1]![index_]! + 1,
                distance[index]![index_ - 1]! + 1,
                distance[index - 1]![index_ - 1]! + cost
              );
            }
          }

          // Allow for fuzzy matching with a threshold
          return distance[normalizedWord.length]![normalizedSearch.length]! <= 2;
        })
      );
    });

    const priceFiltered = searchFiltered.filter((product) => {
      if (!priceFilter) return true;

      const price = product.price;
      switch (priceFilter) {
        case 'high': {
          return price >= 100 && product.priceCategory === 'expensive';
        }
        case 'low': {
          return price < 50 && product.priceCategory === 'cheap';
        }
        case 'medium': {
          return price >= 50 && price < 100 && product.priceCategory === 'medium';
        }
        default: {
          return true;
        }
      }
    });

    return priceFiltered.filter((product) => {
      if (!stockFilter) return true;

      const stockNumber = product.stock;

      switch (stockFilter) {
        case 'available': {
          return stockNumber >= 10 && product.stockStatus === 'available';
        }
        case 'low': {
          return stockNumber > 0 && stockNumber < 10 && product.stockStatus === 'low';
        }
        case 'out': {
          return stockNumber === 0 && product.stockStatus === 'out';
        }
        default: {
          return true;
        }
      }
    });
  }, [products, searchTerm, priceFilter, stockFilter]);

  return (
    <div className="space-y-5">
      <div
        className="
          flex flex-col items-start justify-between gap-3
          sm:flex-row sm:items-center
        "
      >
        <h2>Products</h2>
        <Link
          className="
            rounded bg-blue-600 px-4 py-2 font-medium text-white transition
            hover:bg-blue-700
          "
          to="/add-product"
        >
          Add Product
        </Link>
      </div>

      <div
        className="
          grid gap-3
          sm:grid-cols-2
          lg:grid-cols-3
        "
      >
        <input
          onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
          placeholder="Search products..."
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          type="text"
          value={searchTerm}
        />

        <select
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setPriceFilter(e.target.value)}
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          value={priceFilter}
        >
          <option value="">All Prices</option>
          <option value="low">Low (&lt; $50)</option>
          <option value="medium">Medium ($50 - $100)</option>
          <option value="high">High (&gt; $100)</option>
        </select>

        <select
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setStockFilter(e.target.value)}
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          value={stockFilter}
        >
          <option value="">All Stock</option>
          <option value="out">Out of Stock</option>
          <option value="low">Low Stock</option>
          <option value="available">Available</option>
        </select>
      </div>

      {error && (
        <div
          className="
            rounded bg-red-50 p-3 text-red-700
            dark:bg-red-950 dark:text-red-200
          "
        >
          {error}
        </div>
      )}

      <div
        className="
          grid gap-4
          sm:grid-cols-2
          xl:grid-cols-3
        "
      >
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="
              rounded-lg border border-slate-200 bg-white p-4 shadow-sm
              dark:border-slate-700 dark:bg-slate-900
            "
          >
            <h3>{product.name}</h3>
            <p
              className="
                text-slate-600
                dark:text-slate-300
              "
            >
              Price: ${product.price}
            </p>
            <p
              className={
                product.stock > 0
                  ? `
                    text-emerald-600
                    dark:text-emerald-400
                  `
                  : `
                    text-red-600
                    dark:text-red-400
                  `
              }
            >
              Stock: {product.stock}
            </p>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <p
          className="
            text-center text-slate-600
            dark:text-slate-300
          "
        >
          No products found matching your criteria
        </p>
      )}
    </div>
  );
};

export default ProductList;
