'use client';

import React from 'react';
import { Bill } from '@/lib/store';
import { X } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

interface BillPreviewProps {
  bill: Bill;
  onClose: () => void;
}

export default function BillPreview({ bill, onClose }: BillPreviewProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gray-50 border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Bill #{bill.billNumber}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition"
          >
            <X size={24} />
          </button>
        </div>

        <div id={`bill-${bill.id}`} className="p-8 bg-white">
          {/* Header */}
          <div className="text-center mb-8 pb-8 border-b-2 border-gray-300">
            <h1 className="text-4xl font-bold text-amber-900">NENY'S PURSE HOUSE</h1>
            <p className="text-gray-600 mt-2">Professional Purse Retail</p>
          </div>

          {/* Bill Number and Date */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <p className="text-gray-600 text-sm">Bill Number</p>
              <p className="text-2xl font-bold text-amber-600">#{bill.billNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-gray-600 text-sm">Date</p>
              <p className="text-lg font-semibold text-gray-900">{formatDate(bill.billDate)}</p>
            </div>
          </div>

          {/* Customer Details */}
          <div className="bg-gray-50 p-4 rounded-lg mb-8">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Customer Name</p>
                <p className="text-gray-900 font-semibold">{bill.customerName}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm font-semibold">Mobile Number</p>
                <p className="text-gray-900 font-semibold">{bill.mobileNumber}</p>
              </div>
              {bill.deliveryAddress && (
                <div className="col-span-2">
                  <p className="text-gray-600 text-sm font-semibold">Delivery Address</p>
                  <p className="text-gray-900">{bill.deliveryAddress}</p>
                </div>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-8">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100 border-b-2 border-gray-300">
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Product</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-900 w-20">Qty</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-900 w-28">Price</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-900 w-28">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {bill.items.map((item, index) => (
                  <tr key={index} className="border-b border-gray-200">
                    <td className="px-4 py-3 text-gray-900">{item.productName}</td>
                    <td className="px-4 py-3 text-center text-gray-900">{item.quantity}</td>
                    <td className="px-4 py-3 text-right text-gray-900">{formatCurrency(item.price)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900">
                      {formatCurrency(item.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-8">
            <div className="w-full md:w-80 space-y-3">
              <div className="flex justify-between text-gray-900">
                <span className="font-semibold">Subtotal:</span>
                <span className="font-semibold">{formatCurrency(bill.subtotal)}</span>
              </div>

              {bill.discountPercentage > 0 && (
                <>
                  <div className="flex justify-between text-gray-900">
                    <span className="font-semibold">Discount ({bill.discountPercentage}%):</span>
                    <span className="font-semibold text-red-600">-{formatCurrency(bill.discountAmount)}</span>
                  </div>
                </>
              )}

              <div className="border-t-2 border-gray-300 pt-3 flex justify-between text-xl">
                <span className="font-bold text-gray-900">Total Amount:</span>
                <span className="font-bold text-green-700">{formatCurrency(bill.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center border-t-2 border-gray-300 pt-6 text-gray-600 text-sm">
            <p>Staff Member: <span className="font-semibold">{bill.staffMember}</span></p>
            <p className="mt-2">Thank you for your purchase!</p>
            <p className="mt-4 text-xs">Generated on {new Date().toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex gap-3">
          <button
            onClick={() => window.print()}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition"
          >
            Print
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-lg transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
