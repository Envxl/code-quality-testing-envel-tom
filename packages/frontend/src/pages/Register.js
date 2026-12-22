import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { registerUser } from '../services/api';

const FORM_INPUT =
  'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-blue-600 focus:outline-none focus:ring-[3px] focus:ring-blue-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-950';

const Register = () => {
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    password: '',
    username: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await registerUser(formData);
      navigate('/products');
    } catch (error_) {
      setError(error_.response?.data?.error || 'Registration failed');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  return (
    <div
      className="
      mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm
      transition-colors
      dark:border-slate-800 dark:bg-slate-900
    "
    >
      <h2 className="mb-5 text-center">Register</h2>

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
          name="firstname"
          onChange={handleChange}
          placeholder="First Name"
          type="text"
          value={formData.firstname}
        />
        <input
          className={FORM_INPUT}
          name="lastname"
          onChange={handleChange}
          placeholder="Last Name"
          type="text"
          value={formData.lastname}
        />
        <input
          className={FORM_INPUT}
          name="username"
          onChange={handleChange}
          placeholder="Username"
          type="text"
          value={formData.username}
        />
        <input
          className={FORM_INPUT}
          name="password"
          onChange={handleChange}
          placeholder="Password"
          type="password"
          value={formData.password}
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
          Register
        </button>
      </form>

      <p className="mb-0 mt-5 text-center text-sm">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default Register;
