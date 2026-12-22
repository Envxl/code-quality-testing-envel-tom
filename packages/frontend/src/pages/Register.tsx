import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { registerUser } from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    password: '',
    username: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await registerUser(formData);
      navigate('/products');
    } catch (error_: unknown) {
      const responseData =
        typeof error_ === 'object' &&
        error_ !== null &&
        'response' in error_ &&
        typeof error_.response === 'object' &&
        error_.response !== null &&
        'data' in error_.response
          ? error_.response.data
          : error_;
      const message =
        typeof responseData === 'object' &&
        responseData !== null &&
        'error' in responseData &&
        typeof responseData.error === 'string'
          ? responseData.error
          : error_ instanceof Error
            ? error_.message
            : 'Registration failed';
      setError(message);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  return (
    <div
      className="
        mx-auto max-w-md rounded-lg bg-white p-6 shadow-lg
        dark:bg-slate-900
      "
    >
      <h2 className="mb-5 text-center">Register</h2>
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
          name="firstname"
          onChange={handleChange}
          placeholder="First Name"
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          type="text"
          value={formData.firstname}
        />
        <input
          name="lastname"
          onChange={handleChange}
          placeholder="Last Name"
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          type="text"
          value={formData.lastname}
        />
        <input
          name="username"
          onChange={handleChange}
          placeholder="Username"
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          type="text"
          value={formData.username}
        />
        <input
          name="password"
          onChange={handleChange}
          placeholder="Password"
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          type="password"
          value={formData.password}
        />
        <button
          className="
            rounded bg-blue-600 px-4 py-2 font-medium text-white transition
            hover:bg-blue-700
          "
          type="submit"
        >
          Register
        </button>
      </form>
      <p className="mt-5 text-center">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default Register;
