import type { Product, User } from '../types';

export interface PasswordValidation {
  errors: string[];
  isValid: boolean;
}
export interface UserValidation {
  errors: Partial<Record<keyof User, string | string[]>>;
  isValid: boolean;
}
export interface ProductValidation {
  errors: Partial<Record<keyof Product, string | string[]>>;
  valid: boolean;
}

export const validateEmail = (email: string): boolean => {
  const re =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return re.test(email);
};

export const validatePassword = (password: string): PasswordValidation => {
  const errors: string[] = [];

  if (password.length < 8) errors.push('Password must be at least 8 characters');
  if (!/[A-Z]/.test(password)) errors.push('Password must contain uppercase');
  if (!/[a-z]/.test(password)) errors.push('Password must contain lowercase');
  if (!/[0-9]/.test(password)) errors.push('Password must contain number');

  return {
    errors,
    isValid: errors.length === 0
  };
};

export const validateUser = (user: Partial<User>): UserValidation => {
  const errors: UserValidation['errors'] = {};

  if (!user.firstname) errors.firstname = 'First name is required';
  if (!user.lastname) errors.lastname = 'Last name is required';
  if (!user.username) errors.username = 'Username is required';
  if (user.username && user.username.length < 3) errors.username = 'Username too short';

  if (user.password) {
    const passwordValidation = validatePassword(user.password);
    if (!passwordValidation.isValid) {
      errors.password = passwordValidation.errors;
    }
  } else {
    errors.password = 'Password is required';
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0
  };
};

export const validateProduct = (product: Partial<Product>): ProductValidation => {
  let isValid = true;
  const errors: ProductValidation['errors'] = {};

  if (!product.name || product.name.trim() === '') {
    isValid = false;
    errors.name = 'Name is required';
  }

  if (product.price === undefined || Number.isNaN(Number(product.price))) {
    isValid = false;
    errors.price = 'Valid price is required';
  }

  if (typeof product.price === 'number' && product.price < 0) {
    isValid = false;
    errors.price = 'Price must be positive';
  }

  if (product.stock === undefined || Number.isNaN(Number(product.stock))) {
    isValid = false;
    errors.stock = ['Stock must be a number'];
  }

  if (typeof product.stock === 'number' && product.stock < 0) {
    const stockErrors = Array.isArray(errors.stock) ? errors.stock : [];
    stockErrors.push('Stock cannot be negative');
    errors.stock = stockErrors;
  }

  return { errors, valid: isValid };
};
