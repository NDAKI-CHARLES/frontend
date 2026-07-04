import { useState } from 'react';
import { authService } from '../api/authService';
import { GraduationCap } from 'lucide-react';
import { Link, useNavigate } from 'react-router';

export default function Login({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await authService.login(formData);

      const { token, user } = response.data;
      localStorage.setItem('feemaster_token', token);
      localStorage.setItem('feemaster_user', JSON.stringify(user));

      setSuccess(response.message || 'Login successful!');

      if (onAuthSuccess) {
        onAuthSuccess(user);
      } else {
        setTimeout(() => {
          if (user.role === 'admin') {
            navigate('/admin/ledger');
          } else {
            navigate('/parent/dashboard');
          }
        }, 500);
      }

    } catch (err) {
      const errorData = err.response?.data;
      if (errorData) {
        if (errorData.data) {
          const firstError = Object.values(errorData.data)[0];
          setError(Array.isArray(firstError) ? firstError[0] : errorData.message);
        } else {
          setError(errorData.message || 'Invalid email or password.');
        }
      } else {
        setError('Server network error.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen w-full flex items-center justify-center bg-gray-50 px-6 py-12'>
      <div className='w-full max-w-md bg-white p-8 rounded-xl shadow-md border border-gray-100 flex flex-col justify-center'>

        <section className='flex items-center flex-col justify-center pb-6'>
          <GraduationCap className='text-blue-900 size-16 mb-2' />
          <p className='font-bold text-xl text-gray-800 tracking-wide'>
            fee<span className='text-3xl text-blue-900 font-extrabold'>Master</span>
          </p>
        </section>

        <div className='mb-2 text-center'>
          <h2 className='text-xl font-bold text-gray-800'>Welcome Back</h2>
          <p className='text-sm text-gray-500 mt-1'>Please sign in to access your account</p>
        </div>

        {error && (
          <div className="my-4 p-3 bg-red-50 text-red-700 border border-red-200 text-sm rounded-lg font-medium">
            {error}
          </div>
        )}
        {success && (
          <div className="my-4 p-3 bg-green-50 text-green-700 border border-green-200 text-sm rounded-lg font-medium">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className='flex flex-col gap-4 mt-2'>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>Email Address *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent'
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>Password *</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent'
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className='w-full mt-4 bg-blue-900 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-blue-950 transition duration-200 disabled:bg-blue-300 cursor-pointer text-center'
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <section className="mt-6 pt-4 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-600">
            Don't have an account yet?{' '}
            <Link
              to="/register"
              className="font-semibold text-blue-900 hover:text-blue-950 hover:underline transition duration-150"
            >
              Register
            </Link>
          </p>
        </section>

      </div>
    </div>
  );
}