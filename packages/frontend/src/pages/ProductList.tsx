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
    <div style={{ padding: '20px' }}>
      <div
        style={{
          alignItems: 'center',
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '20px'
        }}
      >
        <h2>Products</h2>
        <Link to="/add-product">
          <button
            style={{
              backgroundColor: '#4CAF50',
              border: 'none',
              borderRadius: '4px',
              color: 'white',
              cursor: 'pointer',
              padding: '10px 20px'
            }}
          >
            Add Product
          </button>
        </Link>
      </div>

      <div
        style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '20px'
        }}
      >
        <input
          onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
          placeholder="Search products..."
          style={{
            border: '1px solid #ddd',
            borderRadius: '4px',
            flex: 1,
            padding: '8px'
          }}
          type="text"
          value={searchTerm}
        />

        <select
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setPriceFilter(e.target.value)}
          style={{
            border: '1px solid #ddd',
            borderRadius: '4px',
            padding: '8px'
          }}
          value={priceFilter}
        >
          <option value="">All Prices</option>
          <option value="low">Low (&lt; $50)</option>
          <option value="medium">Medium ($50 - $100)</option>
          <option value="high">High (&gt; $100)</option>
        </select>

        <select
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setStockFilter(e.target.value)}
          style={{
            border: '1px solid #ddd',
            borderRadius: '4px',
            padding: '8px'
          }}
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
          style={{
            backgroundColor: '#ffebee',
            borderRadius: '4px',
            color: 'red',
            marginBottom: '20px',
            padding: '10px'
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gap: '20px',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))'
        }}
      >
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            style={{
              backgroundColor: 'white',
              border: '1px solid #ddd',
              borderRadius: '8px',
              padding: '15px'
            }}
          >
            <h3 style={{ margin: '0 0 10px 0' }}>{product.name}</h3>
            <p style={{ color: '#666', margin: '5px 0' }}>Price: ${product.price}</p>
            <p
              style={{
                color: product.stock > 0 ? '#4CAF50' : '#f44336',
                margin: '5px 0'
              }}
            >
              Stock: {product.stock}
            </p>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <p style={{ color: '#666', textAlign: 'center' }}>No products found matching your criteria</p>
      )}
    </div>
  );
};

export default ProductList;
