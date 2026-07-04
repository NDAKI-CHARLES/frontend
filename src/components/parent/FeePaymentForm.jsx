import React, { useState } from 'react';
import { parentService } from '../../api/parentService';
import { Smartphone, DollarSign, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function FeePaymentForm() {
  const [formData, setFormData] = useState({
    amount: '',
    phone: '255' // Pre-fill with country code format helper
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null); // 'pending' | 'success' | null
  const [transactionData, setTransactionData] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setPaymentStatus(null);
    setTransactionData(null);

    // Frontend Validations
    const numericAmount = Number(formData.amount);
    if (numericAmount < 100) {
      setError('Minimum payment amount allowed is 100.');
      return;
    }

    const phoneRegex = /^255\d{9}$/;
    if (!phoneRegex.test(formData.phone)) {
      setError('Phone number must be 12 digits starting with 255 (e.g., 255712345678).');
      return;
    }

    setLoading(true);
    try {
      const response = await parentService.initiatePayment({
        amount: numericAmount,
        phone: formData.phone
      });

      // Based on API doc response 201: status is "success", record status is "pending"
      if (response.status === 'success') {
        setPaymentStatus('pending');
        setTransactionData(response.data);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.message || 'M-Pesa payment initiation failed.');
      } else {
        setError('Network error. Failed to initiate transaction.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-xl shadow-md border border-gray-100 p-6 mt-6">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-800 tracking-tight">Make Fee Payment</h3>
        <p className="text-sm text-gray-500 mt-1">Initiate a direct M-Pesa STK Push payment to your handset.</p>
      </div>

      {/* Error Alert Box */}
      {error && (
        <div className="mb-5 p-3 bg-red-50 text-red-700 border border-red-200 text-sm rounded-lg font-medium flex items-start gap-2">
          <AlertCircle className="size-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Payment Processing/Pending System Alert Box */}
      {paymentStatus === 'pending' && (
        <div className="mb-5 p-4 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg text-sm font-medium flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Loader2 className="size-5 shrink-0 animate-spin text-amber-600" />
            <span className="font-bold text-base text-amber-900">Awaiting Confirmation</span>
          </div>
          <p className="text-gray-700 text-xs">
            An M-Pesa PIN prompt has been sent to handset <strong className="font-semibold">{formData.phone}</strong>. Please input your secure M-Pesa PIN on your phone to approve the charge.
          </p>
          {transactionData && (
            <div className="mt-2 pt-2 border-t border-amber-200 text-xs text-amber-900">
              <p><strong>Ref:</strong> {transactionData.transaction_reference}</p>
              <p><strong>Amount Charged:</strong> {Number(transactionData.amount).toLocaleString()} TZS</p>
            </div>
          )}
        </div>
      )}

      {/* Main Payment Fields Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Amount (TZS) *</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <DollarSign className="size-5" />
            </div>
            <input 
              type="number" 
              name="amount"
              placeholder="Minimum 100"
              value={formData.amount} 
              onChange={handleChange}
              disabled={loading || paymentStatus === 'pending'}
              required 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-400" 
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">M-Pesa Mobile Number *</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Smartphone className="size-5" />
            </div>
            <input 
              type="text" 
              name="phone"
              maxLength={12}
              placeholder="255712345678"
              value={formData.phone} 
              onChange={handleChange}
              disabled={loading || paymentStatus === 'pending'}
              required 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-400 font-mono tracking-wider" 
            />
          </div>
          <span className="text-xs text-gray-400 mt-1 block">Format requirement: 12 digits starting with 255</span>
        </div>

        <button 
          type="submit" 
          disabled={loading || paymentStatus === 'pending'}
          className="w-full mt-2 bg-blue-900 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-blue-950 transition duration-200 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="size-5 animate-spin" />}
          {loading ? 'Initializing STK Push...' : 'Pay with M-Pesa'}
        </button>
      </form>
    </div>
  );
}