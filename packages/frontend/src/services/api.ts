import axios from 'axios';

import type { Product, User } from '../types';

const API_URL = 'http://localhost:3001/api';

export interface Credentials {
  username: string;
  password: string;
}
export interface RegistrationData {
  firstname: string;
  lastname: string;
  password: string;
  username: string;
}
interface AuthResponse {
  token: string;
  user: User;
}
interface RegisterResponse {
  token: string;
}
interface ProductsResponse {
  data: Product[];
}

export const loginUser = async (username: string, password: string): Promise<AuthResponse> => {
  try {
    const response = await axios.post<AuthResponse>(`${API_URL}/auth/login`, {
      password,
      username
    });
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const registerUser = async (userData: RegistrationData): Promise<RegisterResponse> => {
  const response = await axios.post<RegisterResponse>(`${API_URL}/auth/register`, userData);
  localStorage.setItem('token', response.data.token);
  return response.data;
};

export async function getUsers(): Promise<User[]> {
  const token = localStorage.getItem('token');
  return axios
    .get<User[]>(`${API_URL}/auth/users`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then((response) => response.data);
}

export const getProducts = async (): Promise<Product[]> => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get<ProductsResponse>(`${API_URL}/products`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const products = response.data.data;

    const processedProducts: Product[] = [];
    for (let index = 0; index < products.length; index++) {
      const product = products[index];
      if (!product) continue;

      let isCheapest = true;
      for (const [index_, product_] of products.entries()) {
        if (index !== index_ && product_.price < product.price) {
          isCheapest = false;
          break;
        }
      }

      let moreExpensiveCount = 0;
      for (const product_ of products) {
        if (product_.price > product.price) {
          moreExpensiveCount++;
        }
      }

      processedProducts.push({
        ...product,
        isCheapest,
        moreExpensiveCount
      });
    }

    return processedProducts;
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
};

export const createProduct = async (productData: Pick<Product, 'name' | 'price' | 'stock'>): Promise<Product> => {
  const token = localStorage.getItem('token');
  const response = await axios.post<Product>(`${API_URL}/products`, productData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};
