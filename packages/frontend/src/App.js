import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import Navigation from './components/Navigation';
import AddProduct from './pages/AddProduct';
import Login from './pages/Login';
import ProductList from './pages/ProductList';
import Register from './pages/Register';
import TailwindTest from './pages/TailwindTest';
import UserList from './pages/UserList';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(!!localStorage.getItem('token'));

  React.useEffect(() => {
    const handleStorageChange = () => {
      setIsAuthenticated(!!localStorage.getItem('token'));
    };

    addEventListener('storage', handleStorageChange);
    return () => removeEventListener('storage', handleStorageChange);
  }, []);

  const refreshAuth = React.useCallback(() => {
    setIsAuthenticated(!!localStorage.getItem('token'));
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen">
        {isAuthenticated && <Navigation onLogout={refreshAuth} />}
        <main
          className="
          mx-auto w-full max-w-[1120px] px-[clamp(1rem,3vw,2rem)] py-4
          md:py-8
        "
        >
          <Routes>
            <Route element={<TailwindTest />} path="/tailwind-test" />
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
        </main>
      </div>
    </BrowserRouter>
  );
}
