import React, { useState, useEffect } from 'react';
import { parentService } from '../../api/parentService';
import { RefreshCw, Clock, CheckCircle2, AlertTriangle, FileText } from 'lucide-react';

export default function TransactionHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHistory = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);
    
    setError(null);
    try {
      const response = await parentService.getTransactionHistory();
      setHistory(response.data || []);
    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.message || 'Failed to sync transaction records.');
      } else {
        setError('Network connectivity error.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Helper function to render conditional badge layout configurations
  const renderStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-green-50 text-green-700 border border-green-200">
            <CheckCircle2 className="size-3.5" /> Approved
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
            <Clock className="size-3.5" /> Pending
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-50 text-gray-600 border border-gray-200">
            {status}
          </span>
        );
    }
  };

  // Utility to clean up ISO strings to a human-readable local structure
  const formatDate = (isoString) => {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto p-12 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-900"></div>
        <span className="ml-3 text-gray-500 font-medium mt-4">Syncing ledger records...</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden mt-6">
      {/* Header Utilities Banner */}
      <div className="p-6 border-b border-gray-100 flex items-center justify-between dynamic-stack">
        <div>
          <h3 className="text-xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
            <FileText className="text-blue-900 size-5" /> Payment Statements
          </h3>
          <p className="text-sm text-gray-500 mt-0.5">Real-time ledger statements tied to your student account.</p>
        </div>
        <button
          onClick={() => fetchHistory(true)}
          disabled={refreshing}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-900 bg-blue-50 hover:bg-blue-100 rounded-lg transition duration-150 disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`size-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Syncing...' : 'Refresh Ledger'}
        </button>
      </div>

      {/* Error Alert Overlay */}
      {error && (
        <div className="m-6 p-3 bg-red-50 text-red-700 border border-red-200 text-sm rounded-lg font-medium flex items-center gap-2">
          <AlertTriangle className="size-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Table Interface Area */}
      {!error && history.length === 0 ? (
        <div className="p-12 text-center text-gray-400 font-medium">
          No records found on file for this profile.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-400 font-semibold text-xs tracking-wider uppercase border-b border-gray-100">
                <th className="py-4 px-6">Date / Time</th>
                <th className="py-4 px-6">Transaction Ref</th>
                <th className="py-4 px-6">M-Pesa Receipt</th>
                <th className="py-4 px-6 text-right">Amount (TZS)</th>
                <th className="py-4 px-6 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm font-medium text-gray-700">
              {history.map((tx) => (
                <tr key={tx.id} className="hover:bg-gray-50/50 transition duration-100">
                  <td className="py-4 px-6 text-gray-500 font-normal">
                    {formatDate(tx.created_at)}
                  </td>
                  <td className="py-4 px-6 font-mono font-semibold text-gray-600">
                    {tx.transaction_reference}
                  </td>
                  <td className="py-4 px-6">
                    {tx.mpesa_receipt_number ? (
                      <span className="font-mono bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs">
                        {tx.mpesa_receipt_number}
                      </span>
                    ) : (
                      <span className="text-gray-400 font-normal italic text-xs">Awaiting Network</span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right font-bold text-gray-800">
                    {Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-4 px-6 text-center whitespace-nowrap">
                    {renderStatusBadge(tx.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}