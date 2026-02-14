'use client';

import React, { useState } from 'react';
import { usePurseStore, Bill } from '@/lib/store';
import { formatCurrency, formatDate, generateBillPDF, getWhatsAppShareLink } from '@/lib/utils';
import { Download, Send, Printer, Eye, Trash2 } from 'lucide-react';
import BillPreview from './BillPreview';

interface BillHistoryProps {
  bills: Bill[];
  onDeleteBill: (id: string) => void;
}

export default function BillHistory({ bills, onDeleteBill }: BillHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'number' | 'customer' | 'mobile' | 'date'>('number');
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [filterStaff, setFilterStaff] = useState('all');
  const { searchBills } = usePurseStore();

  let filteredBills = bills;

  if (searchQuery) {
    filteredBills = searchBills(searchQuery, searchType);
  }

  if (filterStaff !== 'all') {
    filteredBills = filteredBills.filter((bill) => bill.staffMember === filterStaff);
  }

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this bill?')) {
      onDeleteBill(id);
    }
  };

  const handlePrint = (bill: Bill) => {
    window.print();
  };

  const handleDownloadPDF = async (bill: Bill) => {
    setSelectedBill(bill);
    setTimeout(() => {
      generateBillPDF(bill, `bill-${bill.id}`);
    }, 100);
  };

  const handleWhatsAppShare = (bill: Bill) => {
    const link = getWhatsAppShareLink(bill);
    window.open(link, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Search Bills</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <select
            value={searchType}
            onChange={(e) => setSearchType(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900"
          >
            <option value="number">Bill Number</option>
            <option value="customer">Customer Name</option>
            <option value="mobile">Mobile Number</option>
            <option value="date">Date</option>
          </select>

          <input
            type={searchType === 'date' ? 'date' : 'text'}
            placeholder={`Search by ${searchType}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900"
          />

          <select
            value={filterStaff}
            onChange={(e) => setFilterStaff(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900"
          >
            <option value="all">All Staff</option>
            <option value="Vivek">Vivek</option>
            <option value="Nency">Nency</option>
          </select>

          <button
            onClick={() => {
              setSearchQuery('');
              setFilterStaff('all');
            }}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-semibold transition"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Bills Table */}
      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-gray-900">Bill #</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-900">Customer</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-900">Mobile</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-900">Date</th>
                <th className="px-6 py-3 text-right font-semibold text-gray-900">Amount</th>
                <th className="px-6 py-3 text-center font-semibold text-gray-900">Staff</th>
                <th className="px-6 py-3 text-center font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBills.length > 0 ? (
                filteredBills.map((bill) => (
                  <tr key={bill.id} className="border-b hover:bg-gray-50 transition">
                    <td className="px-6 py-4 font-semibold text-amber-600">#{bill.billNumber}</td>
                    <td className="px-6 py-4 text-gray-900">{bill.customerName}</td>
                    <td className="px-6 py-4 text-gray-600">{bill.mobileNumber}</td>
                    <td className="px-6 py-4 text-gray-600">{formatDate(bill.billDate)}</td>
                    <td className="px-6 py-4 text-right font-semibold text-green-700">
                      {formatCurrency(bill.totalAmount)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
                        {bill.staffMember}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => setSelectedBill(bill)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="View"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleDownloadPDF(bill)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                          title="Download PDF"
                        >
                          <Download size={18} />
                        </button>
                        <button
                          onClick={() => handleWhatsAppShare(bill)}
                          className="p-2 text-green-500 hover:bg-green-50 rounded-lg transition"
                          title="Share on WhatsApp"
                        >
                          <Send size={18} />
                        </button>
                        <button
                          onClick={() => handlePrint(bill)}
                          className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition"
                          title="Print"
                        >
                          <Printer size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(bill.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No bills found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bill Preview Modal */}
      {selectedBill && <BillPreview bill={selectedBill} onClose={() => setSelectedBill(null)} />}
    </div>
  );
}
