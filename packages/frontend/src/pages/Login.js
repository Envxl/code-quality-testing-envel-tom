import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { loginUser } from '../services/api';

const FORM_INPUT =
  'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-blue-600 focus:outline-none focus:ring-[3px] focus:ring-blue-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-950';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await loginUser(username, password);
      onLogin();
      navigate('/products');
    } catch (error_) {
      setError(error_.error || 'An error occurred');
    }
  };

  return (
    <div
      className="
      mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm
      transition-colors
      dark:border-slate-800 dark:bg-slate-900
    "
    >
      <h2 className="mb-5 text-center">Login</h2>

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
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          type="text"
          value={username}
        />
        <input
          className={FORM_INPUT}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          type="password"
          value={password}
        />
        <button
          className="
            inline-flex min-h-11 w-full cursor-pointer items-center
            justify-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium
            text-white transition-colors
            hover:bg-green-700
            dark:hover:bg-green-500
          "
          type="submit"
        >
          Login
        </button>
      </form>

      <p className="mb-0 mt-5 text-center text-sm">
        Don&apos;t have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
};

Login.propTypes = {
  onLogin: PropTypes.func.isRequired
};

export default Login;
