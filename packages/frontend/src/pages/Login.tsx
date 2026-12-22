import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { loginUser } from '../services/api';

interface LoginProperties {
  onLogin: () => void;
}

const Login = ({ onLogin }: LoginProperties) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await loginUser(username, password);
      onLogin();
      navigate('/products');
    } catch (error_: unknown) {
      setError(
        typeof error_ === 'object' && error_ !== null && 'error' in error_ && typeof error_.error === 'string'
          ? error_.error
          : 'An error occurred'
      );
    }
  };

  return (
    <div
      className="
        mx-auto max-w-md rounded-lg bg-white p-6 shadow-lg
        dark:bg-slate-900
      "
    >
      <h2 className="mb-5 text-center">Login</h2>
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
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none transition
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          type="text"
          value={username}
        />
        <input
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none transition
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          type="password"
          value={password}
        />
        <button
          className="
            rounded bg-blue-600 px-4 py-2 font-medium text-white transition
            hover:bg-blue-700
          "
          type="submit"
        >
          Login
        </button>
      </form>
      <p className="mt-5 text-center">
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
};

export default Login;
