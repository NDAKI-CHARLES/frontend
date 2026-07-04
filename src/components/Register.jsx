import React, { useState } from 'react';
import { authService } from '../api/authService';
import { GraduationCap } from 'lucide-react';
import { Link, useNavigate } from 'react-router';

export default function Register() {
  const navigate = useNavigate();
  const [role, setRole] = useState('parent');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    phone: '',
    reg_number: ''
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      let response;
      if (role === 'admin') {
        const { reg_number, ...adminPayload } = formData;
        response = await authService.registerAdmin(adminPayload);
      } else {
        response = await authService.registerParent(formData);
      }

      const { token, user } = response.data;
      localStorage.setItem('feemaster_token', token);
      localStorage.setItem('feemaster_user', JSON.stringify(user));
      setSuccess(response.message || 'Registration successful!');

      setTimeout(() => {
        navigate('/login');
      }, 500);

    } catch (err) {
      const errorData = err.response?.data;
      if (errorData) {
        if (errorData.data) {
          const firstError = Object.values(errorData.data)[0];
          setError(Array.isArray(firstError) ? firstError[0] : errorData.message);
        } else {
          setError(errorData.message || 'An error occurred during registration.');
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

        <section className='mb-6'>
          <p className='text-sm leading-8 font-semibold text-gray-500 uppercase tracking-wider mb-2'>
            Choose your role
          </p>
          <div className='flex gap-6 items-center'>
            <label className='flex items-center gap-2 font-medium text-gray-700 cursor-pointer'>
              <input
                type="radio"
                name="role"
                checked={role === 'parent'}
                onChange={() => handleRoleChange('parent')}
                className="w-4 h-4 text-blue-900 focus:ring-blue-900"
              />
              Parent
            </label>
            <label className='flex items-center gap-2 font-medium text-gray-700 cursor-pointer'>
              <input
                type="radio"
                name="role"
                checked={role === 'admin'}
                onChange={() => handleRoleChange('admin')}
                className="w-4 h-4 text-blue-900 focus:ring-blue-900"
              />
              Admin
            </label>
          </div>
        </section>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-200 text-sm rounded-lg font-medium">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 bg-green-50 text-green-700 border border-green-200 text-sm rounded-lg font-medium">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>Full Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent'
            />
          </div>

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
            <label className='block text-sm font-medium text-gray-700 mb-1'>Phone Number</label>
            <input
              type="text"
              name="phone"
              placeholder="255xxxxxxxxx"
              value={formData.phone}
              onChange={handleChange}
              className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent'
            />
          </div>

          {role === 'parent' && (
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>Student Registration Number *</label>
              <input
                type="text"
                name="reg_number"
                placeholder="STU-2024-001"
                value={formData.reg_number}
                onChange={handleChange}
                required
                className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent'
              />
              <p className="text-xs text-gray-500 mt-1">Must match an existing student registration number</p>
            </div>
          )}

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>Password *</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={8}
              className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent'
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>Confirm Password *</label>
            <input
              type="password"
              name="password_confirmation"
              value={formData.password_confirmation}
              onChange={handleChange}
              required
              minLength={8}
              className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent'
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className='w-full mt-2 bg-blue-900 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-blue-950 transition duration-200 disabled:bg-blue-300 cursor-pointer text-center'
          >
            {loading ? 'Processing...' : `Register as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
          </button>
        </form>

        <section className="mt-6 pt-4 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-blue-900 hover:text-blue-950 hover:underline transition duration-150"
            >
              Sign In
            </Link>
          </p>
        </section>

      </div>
    </div>
  );
}