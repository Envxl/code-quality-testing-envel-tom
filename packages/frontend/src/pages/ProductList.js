import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { getProducts } from '../services/api';

const BTN_PRIMARY =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-700 hover:text-white hover:no-underline dark:bg-blue-600 dark:text-white dark:hover:bg-blue-500 dark:hover:text-white';

const FORM_INPUT =
  'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-blue-600 focus:outline-none focus:ring-[3px] focus:ring-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-950';

const BADGE = 'inline-block rounded-full px-2 py-0.5 text-xs font-semibold';
const BADGE_SUCCESS = 'bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-400';
const BADGE_DANGER = 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400';

const levenshteinDistance = (source, target) => {
  const distance = Array.from({ length: source.length + 1 }, () => Array.from({ length: target.length + 1 }, () => 0));

  for (let row = 0; row <= source.length; row++) {
    distance[row][0] = row;
  }

  for (let column = 0; column <= target.length; column++) {
    distance[0][column] = column;
  }

  for (let row = 1; row <= source.length; row++) {
    for (let column = 1; column <= target.length; column++) {
      const cost = source[row - 1] === target[column - 1] ? 0 : 1;

      distance[row][column] = Math.min(
        distance[row - 1][column] + 1,
        distance[row][column - 1] + 1,
        distance[row - 1][column - 1] + cost
      );
    }
  }

  return distance[source.length][target.length];
};

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceFilter, setPriceFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        const processedData = data.map((item) => ({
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
    fetchProducts();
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

          return levenshteinDistance(normalizedWord, normalizedSearch) <= 2;
        })
      );
    });

    const priceFiltered = searchFiltered.filter((product) => {
      if (!priceFilter) return true;

      const price = Number(product.price);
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

      const stockNumber = Math.trunc(Number(product.stock));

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
    <div>
      <div
        className="
        mb-6 flex flex-wrap items-center justify-between gap-3
        [&_h2]:mb-0
      "
      >
        <h2>Products</h2>
        <Link className={BTN_PRIMARY} to="/add-product">
          Add Product
        </Link>
      </div>

      <div
        className="
        mb-6 flex flex-col gap-3
        md:flex-row md:items-center
      "
      >
        <input
          className={`
            ${FORM_INPUT}
            md:flex-[2]
          `}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search products..."
          type="text"
          value={searchTerm}
        />

        <select
          className={`
            ${FORM_INPUT}
            md:flex-1
          `}
          onChange={(event) => setPriceFilter(event.target.value)}
          value={priceFilter}
        >
          <option value="">All Prices</option>
          <option value="low">Low (&lt; $50)</option>
          <option value="medium">Medium ($50 - $100)</option>
          <option value="high">High (&gt; $100)</option>
        </select>

        <select
          className={`
            ${FORM_INPUT}
            md:flex-1
          `}
          onChange={(event) => setStockFilter(event.target.value)}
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
          mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm
          text-red-600
          dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400
        "
        >
          {error}
        </div>
      )}

      <div
        className="
        grid grid-cols-1 gap-4
        sm:grid-cols-2
        lg:grid-cols-3 lg:gap-6
      "
      >
        {filteredProducts.map((product) => (
          <div
            className="
              rounded-xl border border-slate-200 bg-white p-4 shadow-sm
              transition-colors
              dark:border-slate-800 dark:bg-slate-900
              sm:p-6
            "
            key={product.id}
          >
            <h3>{product.name}</h3>
            <p className="mb-2 font-medium">Price: ${product.price}</p>
            <span
              className={`
              ${BADGE}
              ${product.stock > 0 ? BADGE_SUCCESS : BADGE_DANGER}
            `}
            >
              Stock: {product.stock}
            </span>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <p className="px-4 py-8 text-center">No products found matching your criteria</p>
      )}
    </div>
  );
};

export default ProductList;
