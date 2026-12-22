import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import Navigation from './components/Navigation';
import AddProduct from './pages/AddProduct';
import Login from './pages/Login';
import ProductList from './pages/ProductList';
import Register from './pages/Register';
import UserList from './pages/UserList';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(!!localStorage.getItem('token'));

  React.useEffect(() => {
    const handleStorageChange = () => {
      setIsAuthenticated(!!localStorage.getItem('token'));
    };

    globalThis.addEventListener('storage', handleStorageChange);
    return () => globalThis.removeEventListener('storage', handleStorageChange);
  }, []);

  const refreshAuth = React.useCallback(() => {
    setIsAuthenticated(!!localStorage.getItem('token'));
  }, []);

  return (
    <BrowserRouter>
      <div
        className="
          min-h-screen bg-slate-50 p-5 text-slate-900 transition-colors
          duration-200
          dark:bg-slate-950 dark:text-slate-100
        "
      >
        {isAuthenticated && <Navigation onLogout={refreshAuth} />}
        <Routes>
          <Route element={<Login onLogin={refreshAuth} />} path="/login" />
          <Route element={<Register />} path="/register" />
          <Route element={<UserList />} path="/users" />
          <Route element={<ProductList />} path="/products" />
          <Route element={<AddProduct />} path="/add-product" />
          <Route
            element={isAuthenticated ? <Navigate replace to="/products" /> : <Navigate replace to="/login" />}
            path="/"
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
