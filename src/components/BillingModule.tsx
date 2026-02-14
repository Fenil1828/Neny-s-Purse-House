'use client';

import React, { useState } from 'react';
import { usePurseStore } from '@/lib/store';
import { PlusCircle, FileText } from 'lucide-react';
import BillForm from './BillForm';
import BillHistory from './BillHistory';
import { formatCurrency } from '@/lib/utils';

export default function BillingModule() {
  const { bills, addBill, deleteBill, purses } = usePurseStore();
  const [showForm, setShowForm] = useState(false);

  const handleSaveBill = (billData: any) => {
    // Reduce stock for each item
    billData.items.forEach((item: any) => {
      const purse = purses.find((p) => p.id === item.productId);
      if (purse) {
        const newQuantity = purse.quantity - item.quantity;
        if (newQuantity >= 0) {
          usePurseStore.setState((state) => ({
            purses: state.purses.map((p) =>
              p.id === item.productId ? { ...p, quantity: newQuantity } : p
            ),
          }));
        }
      }
    });

    addBill(billData);
    setShowForm(false);
  };

  const handleDeleteBill = (id: string) => {
    // Restore stock for deleted bill
    const bill = bills.find((b) => b.id === id);
    if (bill) {
      bill.items.forEach((item) => {
        const purse = purses.find((p) => p.id === item.productId);
        if (purse) {
          usePurseStore.setState((state) => ({
            purses: state.purses.map((p) =>
              p.id === item.productId
                ? { ...p, quantity: p.quantity + item.quantity }
                : p
            ),
          }));
        }
      });
    }

    deleteBill(id);
  };

  const totalRevenue = bills.reduce((sum, bill) => sum + bill.totalAmount, 0);
  const totalSales = bills.length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Revenue</p>
              <p className="text-3xl font-bold text-green-700 mt-2">{formatCurrency(totalRevenue)}</p>
            </div>
            <div className="text-4xl opacity-20">₹</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Bills</p>
              <p className="text-3xl font-bold text-blue-700 mt-2">{totalSales}</p>
            </div>
            <FileText className="text-blue-300" size={40} />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border border-purple-200">
          <p className="text-gray-600 text-sm font-medium">Average Bill Value</p>
          <p className="text-3xl font-bold text-purple-700 mt-2">
            {totalSales > 0 ? formatCurrency(totalRevenue / totalSales) : formatCurrency(0)}
          </p>
        </div>
      </div>

      {/* Create Bill Button */}
      <div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-6 py-3 rounded-lg font-semibold transition"
        >
          <PlusCircle size={20} />
          Create New Bill
        </button>
      </div>

      {/* Bill History */}
      <BillHistory bills={bills} onDeleteBill={handleDeleteBill} />

      {/* Bill Form Modal */}
      {showForm && <BillForm onClose={() => setShowForm(false)} onSave={handleSaveBill} />}
    </div>
  );
}
