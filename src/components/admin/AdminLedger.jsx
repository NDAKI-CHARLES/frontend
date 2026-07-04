import React, { useState, useEffect } from 'react';
import { adminService } from '../../api/adminService';
import { 
  FileSpreadsheet, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Loader2, 
  RefreshCw, 
  User, 
  Hash, 
  CreditCard 
} from 'lucide-react';

export default function AdminLedger() {
  const [ledger, setLedger] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null); // Track ID of row being approved

  const fetchLedger = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    setError(null);
    try {
      const response = await adminService.getCentralLedger();
      setLedger(response.data || []);
    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.message || 'Failed to sync central school ledger.');
      } else {
        setError('Network connectivity error. Could not connect to API.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  const handleApprove = async (paymentId) => {
    setActionLoadingId(paymentId);
    setError(null);
    try {
      const response = await adminService.approvePayment(paymentId);
      if (response.status === 'success') {
        // Optimistically update local state or silent reload
        fetchLedger(true);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.message || 'Failed to approve payment confirmation.');
      } else {
        setError('Network error processing approval.');
      }
    } finally {
      setActionLoadingId(null);
    }
  };

  const renderStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-green-50 text-green-700 border border-green-200">
            <CheckCircle className="size-3.5" /> Approved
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
      <div className="w-full bg-white rounded-xl shadow-md border border-gray-100 p-12 flex flex-col justify-center items-center h-64">
        <Loader2 className="animate-spin text-blue-900 size-8" />
        <span className="text-gray-400 text-sm font-medium mt-3">Fetching global accounts...</span>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
      
      {/* Header Utilities Banner */}
      <div className="p-6 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="text-blue-900 size-5" /> Central Fee Ledger
          </h3>
          <p className="text-sm text-gray-500 mt-0.5">Global audit view and administrative reconciliation space.</p>
        </div>
        <button
          onClick={() => fetchLedger(false)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-900 bg-blue-50 hover:bg-blue-100 rounded-lg transition cursor-pointer"
        >
          <RefreshCw className="size-3.5" />
          Refresh Registry
        </button>
      </div>

      {/* Global Error Display */}
      {error && (
        <div className="m-6 p-3 bg-red-50 text-red-700 border border-red-200 text-sm rounded-lg font-medium flex items-center gap-2">
          <AlertTriangle className="size-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Ledger Data Sheet */}
      {ledger.length === 0 ? (
        <div className="p-12 text-center text-gray-400 text-sm font-medium">
          No transactions recorded on this server network.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-400 font-bold text-xs uppercase tracking-wider border-b border-gray-100">
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6">Student Details</th>
                <th className="py-4 px-6">References</th>
                <th className="py-4 px-6 text-right">Amount (TZS)</th>
                <th className="py-4 px-6 text-center">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm text-gray-700">
              {ledger.map((tx) => (
                <tr key={tx.id} className="hover:bg-gray-50/25 transition">
                  {/* Date column */}
                  <td className="py-4 px-6 text-gray-400 text-xs font-normal whitespace-nowrap">
                    {formatDate(tx.created_at)}
                  </td>

                  {/* Nested Student profile object column */}
                  <td className="py-4 px-6 font-medium">
                    {tx.student ? (
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-800">{tx.student.name}</span>
                        <span className="text-[11px] text-gray-400 font-mono mt-0.5">{tx.student.reg_number} • {tx.student.class}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400 italic text-xs">Unknown Student Record</span>
                    )}
                  </td>

                  {/* TXN and M-Pesa tracking codes */}
                  <td className="py-4 px-6 font-mono text-xs">
                    <div className="flex flex-col gap-1">
                      <span className="text-gray-600">Ref: <strong>{tx.transaction_reference}</strong></span>
                      {tx.mpesa_receipt_number && (
                        <span className="bg-blue-50 text-blue-800 font-bold rounded px-1.5 py-0.2 self-start text-[10px]">
                          Receipt: {tx.mpesa_receipt_number}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Financial Amount formatting */}
                  <td className="py-4 px-6 text-right font-bold text-gray-800 text-base">
                    {Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>

                  {/* Core Status Badge matching conditions */}
                  <td className="py-4 px-6 text-center whitespace-nowrap">
                    {renderStatusBadge(tx.status)}
                  </td>

                  {/* Action verification buttons targeting PATCH mechanism */}
                  <td className="py-4 px-6 text-right whitespace-nowrap">
                    {tx.status?.toLowerCase() === 'pending' ? (
                      <button
                        onClick={() => handleApprove(tx.id)}
                        disabled={actionLoadingId !== null}
                        className="bg-blue-900 hover:bg-blue-950 text-white text-xs font-bold py-1.5 px-3 rounded-lg shadow-sm transition disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-1"
                      >
                        {actionLoadingId === tx.id && <Loader2 className="size-3 animate-spin" />}
                        Approve Payment
                      </button>
                    ) : (
                      <span className="text-gray-400 font-medium italic text-xs px-3">Settled Account</span>
                    )}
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