'use client';

import React, { useState } from 'react';
import { usePurseStore, PurseItem } from '@/lib/store';
import { PlusCircle, Search, AlertTriangle, Edit, Trash2, TrendingDown, CheckCircle } from 'lucide-react';
import PurseForm from './PurseForm';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function InventoryModule() {
  const { purses, deletePurse, getTotalInventoryCount, getTotalInventoryValue, getLowStockItems, getTotalCostOfGoodsSold, bills } = usePurseStore();
  const [showForm, setShowForm] = useState(false);
  const [selectedPurse, setSelectedPurse] = useState<PurseItem | undefined>();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const lowStockItems = getLowStockItems();
  const totalInventory = getTotalInventoryCount();
  const totalInventoryValue = getTotalInventoryValue();
  const totalCOGS = getTotalCostOfGoodsSold();
  const totalTransactions = bills.length;

  const filteredPurses = purses.filter((purse) => {
    const matchesSearch = purse.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      purse.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || purse.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [...new Set(purses.map((p) => p.category))];

  const handleEdit = (purse: PurseItem) => {
    setSelectedPurse(purse);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this purse?')) {
      deletePurse(id);
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedPurse(undefined);
  };

  return (
    <div className="space-y-6">
      {/* Header with metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-4 sm:p-6 border border-amber-200">
          <p className="text-gray-600 text-xs sm:text-sm font-medium">Total Inventory</p>
          <p className="text-xl sm:text-2xl font-bold text-amber-900 mt-2">કુલ રોકાણ છે</p>
          <div className="mt-3 space-y-2">
            <p className="text-amber-700 text-sm">
              <span className="text-xs text-gray-600">Items: </span>
              <span className="text-lg sm:text-xl font-bold">{totalInventory}</span>
            </p>
            <p className="text-amber-700 text-sm">
              <span className="text-xs text-gray-600">Total Cost: </span>
              <span className="text-base sm:text-lg font-bold">{formatCurrency(totalInventoryValue)}</span>
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 sm:p-6 border border-blue-200">
          <p className="text-gray-600 text-xs sm:text-sm font-medium">Total Products</p>
          <p className="text-2xl sm:text-3xl font-bold text-blue-900 mt-2">{purses.length}</p>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-4 sm:p-6 border border-amber-200">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-xs sm:text-sm font-medium">COGS</p>
            <TrendingDown className="text-amber-600" size={18} />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-amber-700">{formatCurrency(totalCOGS)}</p>
          <p className="text-xs text-amber-600 mt-2">Cost of items sold</p>
        </div>

        <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg p-4 sm:p-6 border border-indigo-200">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-xs sm:text-sm font-medium">Transactions</p>
            <CheckCircle className="text-indigo-600" size={18} />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-indigo-700">{totalTransactions}</p>
          <p className="text-xs text-indigo-600 mt-2">Total bills created</p>
        </div>

        {lowStockItems.length > 0 && (
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-6 border border-red-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="text-red-600" size={20} />
              <p className="text-gray-600 text-sm font-medium">Low Stock Alert</p>
            </div>
            <p className="text-2xl font-bold text-red-700 mt-2">{lowStockItems.length} items</p>
          </div>
        )}
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-2 sm:gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900 text-sm"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900 text-sm flex-1"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              setSelectedPurse(undefined);
              setShowForm(true);
            }}
            className="flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg font-semibold transition text-sm"
          >
            <PlusCircle size={18} />
            <span>Add Purse</span>
          </button>
        </div>
      </div>

      {/* Low Stock Items Alert */}
      {lowStockItems.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="font-semibold text-red-900 mb-3">Low Stock Items</h3>
          <div className="space-y-2">
            {lowStockItems.map((item) => (
              <p key={item.id} className="text-sm text-red-800">
                <span className="font-medium">{item.name}</span> - Only {item.quantity} left in stock
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {filteredPurses.length > 0 ? (
          filteredPurses.map((purse) => (
            <div
              key={purse.id}
              className="bg-white rounded-lg shadow hover:shadow-lg transition border border-gray-200 overflow-hidden flex flex-col"
            >
              {/* Image */}
              <div className="relative w-full h-32 sm:h-48 bg-gray-100 overflow-hidden">
                {purse.image ? (
                  <img src={purse.image} alt={purse.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                    No Image
                  </div>
                )}
                {purse.quantity <= purse.lowStockThreshold && (
                  <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                    Low Stock
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="p-3 sm:p-4 space-y-2 sm:space-y-3 flex-1 flex flex-col">
                <div>
                  <h3 className="font-bold text-gray-900 text-sm sm:text-base">{purse.name}</h3>
                  <p className="text-xs sm:text-sm text-gray-600">{purse.category}</p>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{purse.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm">
                  <div className="bg-gray-50 p-2 rounded">
                    <p className="text-xs text-gray-600">Cost Price</p>
                    <p className="font-semibold text-gray-900">{formatCurrency(purse.costPrice)}</p>
                  </div>
                  <div className="bg-green-50 p-2 rounded">
                    <p className="text-xs text-gray-600">Selling Price</p>
                    <p className="font-semibold text-green-700">{formatCurrency(purse.sellingPrice)}</p>
                  </div>
                </div>

                <div className="bg-blue-50 p-2 rounded text-xs">
                  <p className="text-gray-600">Stock: <span className="font-semibold">{purse.quantity}</span> units</p>
                </div>

                <div className="flex gap-2 pt-2 mt-auto">
                  <button
                    onClick={() => handleEdit(purse)}
                    className="flex-1 flex items-center justify-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 rounded-lg font-semibold text-xs sm:text-sm transition"
                  >
                    <Edit size={14} className="sm:w-4 sm:h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(purse.id)}
                    className="flex-1 flex items-center justify-center gap-1 bg-red-50 hover:bg-red-100 text-red-700 py-2 rounded-lg font-semibold text-xs sm:text-sm transition"
                  >
                    <Trash2 size={14} className="sm:w-4 sm:h-4" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500 text-sm sm:text-lg">No products found</p>
          </div>
        )}
      </div>

      {/* Form Modal */}
      {showForm && <PurseForm onClose={handleCloseForm} purse={selectedPurse} />}
    </div>
  );
}
