'use client';

import React, { useState } from 'react';
import { usePurseStore, BillItem } from '@/lib/store';
import { Trash2, Plus } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface BillFormProps {
  onClose: () => void;
  onSave: (billData: any) => void;
}

export default function BillForm({ onClose, onSave }: BillFormProps) {
  const { purses } = usePurseStore();
  const [formData, setFormData] = useState({
    customerName: '',
    mobileNumber: '',
    billDate: new Date().toISOString().split('T')[0],
    deliveryAddress: '',
    staffMember: 'Vivek',
    discountPercentage: 0,
  });

  const [billItems, setBillItems] = useState<BillItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const calculateTotals = () => {
    const subtotal = billItems.reduce((sum, item) => sum + item.subtotal, 0);
    const discountAmount = (subtotal * formData.discountPercentage) / 100;
    const totalAmount = subtotal - discountAmount;

    return { subtotal, discountAmount, totalAmount };
  };

  const addItem = () => {
    if (!selectedProductId) {
      alert('Please select a product');
      return;
    }

    const product = purses.find((p) => p.id === selectedProductId);
    if (!product) return;

    if (selectedQuantity > product.quantity) {
      alert('Quantity exceeds available stock');
      return;
    }

    const existingItem = billItems.find((item) => item.productId === selectedProductId);

    if (existingItem) {
      if (existingItem.quantity + selectedQuantity > product.quantity) {
        alert('Quantity exceeds available stock');
        return;
      }
      setBillItems(
        billItems.map((item) =>
          item.productId === selectedProductId
            ? {
              ...item,
              quantity: item.quantity + selectedQuantity,
              subtotal: (item.quantity + selectedQuantity) * item.price,
            }
            : item
        )
      );
    } else {
      setBillItems([
        ...billItems,
        {
          productId: selectedProductId,
          productName: product.name,
          quantity: selectedQuantity,
          price: product.sellingPrice,
          subtotal: selectedQuantity * product.sellingPrice,
        },
      ]);
    }

    setSelectedProductId('');
    setSelectedQuantity(1);
  };

  const removeItem = (productId: string) => {
    setBillItems(billItems.filter((item) => item.productId !== productId));
  };

  const updateItemQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(productId);
      return;
    }

    const product = purses.find((p) => p.id === productId);
    if (!product || newQuantity > product.quantity) {
      alert('Invalid quantity');
      return;
    }

    setBillItems(
      billItems.map((item) =>
        item.productId === productId
          ? {
            ...item,
            quantity: newQuantity,
            subtotal: newQuantity * item.price,
          }
          : item
      )
    );
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerName.trim()) newErrors.customerName = 'Customer name is required';
    if (!formData.mobileNumber.trim()) newErrors.mobileNumber = 'Mobile number is required';
    if (!/^\d{10}$/.test(formData.mobileNumber)) newErrors.mobileNumber = 'Mobile number must be 10 digits';
    if (billItems.length === 0) newErrors.items = 'Add at least one item to the bill';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const { subtotal, discountAmount, totalAmount } = calculateTotals();

    onSave({
      ...formData,
      items: billItems,
      subtotal,
      discountAmount,
      totalAmount,
    });
  };

  const { subtotal, discountAmount, totalAmount } = calculateTotals();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gray-50 border-b border-gray-200 px-6 py-4">
          <h2 className="text-2xl font-bold text-gray-900">Create New Bill</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Customer Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-lg">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Customer Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900 ${
                  errors.customerName ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter customer name"
              />
              {errors.customerName && <p className="text-red-600 text-sm mt-1">{errors.customerName}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={formData.mobileNumber}
                onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900 ${
                  errors.mobileNumber ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="10-digit mobile number"
              />
              {errors.mobileNumber && <p className="text-red-600 text-sm mt-1">{errors.mobileNumber}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Bill Date
              </label>
              <input
                type="date"
                value={formData.billDate}
                onChange={(e) => setFormData({ ...formData, billDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Staff Member
              </label>
              <select
                value={formData.staffMember}
                onChange={(e) => setFormData({ ...formData, staffMember: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900"
              >
                <option value="Vivek">Vivek</option>
                <option value="Nency">Nency</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Delivery Address (Optional)
              </label>
              <textarea
                value={formData.deliveryAddress}
                onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900"
                placeholder="Enter delivery address"
                rows={2}
              />
            </div>
          </div>

          {/* Add Items */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Add Items</h3>
            <div className="flex gap-3 bg-blue-50 p-4 rounded-lg">
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900"
              >
                <option value="">Select a product</option>
                {purses.map((purse) => (
                  <option key={purse.id} value={purse.id}>
                    {purse.name} - Stock: {purse.quantity}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="1"
                value={selectedQuantity}
                onChange={(e) => setSelectedQuantity(Math.max(1, parseInt(e.target.value)))}
                className="w-20 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900"
              />

              <button
                type="button"
                onClick={addItem}
                className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition"
              >
                <Plus size={20} />
                Add
              </button>
            </div>

            {errors.items && <p className="text-red-600 text-sm">{errors.items}</p>}
          </div>

          {/* Bill Items Table */}
          {billItems.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-2 text-left font-semibold text-gray-900">Product</th>
                    <th className="px-4 py-2 text-center font-semibold text-gray-900">Qty</th>
                    <th className="px-4 py-2 text-right font-semibold text-gray-900">Price</th>
                    <th className="px-4 py-2 text-right font-semibold text-gray-900">Subtotal</th>
                    <th className="px-4 py-2 text-center font-semibold text-gray-900">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {billItems.map((item) => (
                    <tr key={item.productId} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900">{item.productName}</td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            updateItemQuantity(item.productId, parseInt(e.target.value))
                          }
                          className="w-12 px-2 py-1 border border-gray-300 rounded text-center text-gray-900"
                        />
                      </td>
                      <td className="px-4 py-3 text-right text-gray-900">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-900">
                        {formatCurrency(item.subtotal)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="text-red-600 hover:text-red-800 transition"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Discount and Totals */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Discount Percentage (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.discountPercentage}
                onChange={(e) => setFormData({ ...formData, discountPercentage: parseFloat(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900"
              />
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-semibold text-gray-900">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Discount:</span>
                  <span className="font-semibold text-gray-900">-{formatCurrency(discountAmount)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between">
                  <span className="font-bold text-lg text-green-900">Total Amount:</span>
                  <span className="font-bold text-lg text-green-700">{formatCurrency(totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 rounded-lg transition"
            >
              Create Bill
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-lg transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
