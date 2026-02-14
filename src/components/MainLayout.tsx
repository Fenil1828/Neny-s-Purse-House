'use client';

import React, { useState } from 'react';
import { usePurseStore } from '@/lib/store';
import { Package, ShoppingCart, BarChart3, Settings } from 'lucide-react';
import InventoryModule from './InventoryModule';
import BillingModule from './BillingModule';
import DashboardModule from './DashboardModule';

type ActiveTab = 'dashboard' | 'inventory' | 'billing' | 'settings';

export default function MainLayout() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const { purses, bills, getTotalInventoryCount } = usePurseStore();

  const totalItems = getTotalInventoryCount();
  const totalRevenue = bills.reduce((sum, bill) => sum + bill.totalAmount, 0);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-full px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-amber-900">Neny's Purse House</h1>
              <p className="text-gray-600 text-xs sm:text-sm mt-1">Professional Purse Retail Management System</p>
            </div>
            <div className="text-right">
              <p className="text-gray-600 text-xs sm:text-sm">Welcome Back</p>
              <p className="text-sm sm:text-lg font-semibold text-gray-900">
                {new Date().toLocaleDateString('en-IN', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-full px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Navigation Tabs */}
        <div className="flex flex-col sm:flex-row gap-1 mb-6 sm:mb-8 bg-white p-1 rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-6 py-2 sm:py-3 rounded-md font-semibold text-sm sm:text-base whitespace-nowrap transition ${
              activeTab === 'dashboard'
                ? 'bg-amber-600 text-white'
                : 'text-gray-700 hover:text-amber-600'
            }`}
          >
            <BarChart3 size={18} className="sm:w-5 sm:h-5" />
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-6 py-2 sm:py-3 rounded-md font-semibold text-sm sm:text-base whitespace-nowrap transition ${
              activeTab === 'inventory'
                ? 'bg-amber-600 text-white'
                : 'text-gray-700 hover:text-amber-600'
            }`}
          >
            <Package size={18} className="sm:w-5 sm:h-5" />
            <span>Inventory</span>
            <span className="text-xs">({purses.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('billing')}
            className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-6 py-2 sm:py-3 rounded-md font-semibold text-sm sm:text-base whitespace-nowrap transition ${
              activeTab === 'billing'
                ? 'bg-amber-600 text-white'
                : 'text-gray-700 hover:text-amber-600'
            }`}
          >
            <ShoppingCart size={18} className="sm:w-5 sm:h-5" />
            <span>Billing</span>
            <span className="text-xs">({bills.length})</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          {activeTab === 'dashboard' && <DashboardModule />}
          {activeTab === 'inventory' && <InventoryModule />}
          {activeTab === 'billing' && <BillingModule />}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-bold mb-2">Neny's Purse House</h3>
              <p className="text-gray-400 text-sm">Professional purse retail management system</p>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-2">Quick Stats</h3>
              <ul className="text-gray-400 text-sm space-y-1">
                <li>Total Products: {purses.length}</li>
                <li>Total Stock: {totalItems} items</li>
                <li>Total Bills: {bills.length}</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-2">Contact</h3>
              <p className="text-gray-400 text-sm">
                For support, please contact the staff
              </p>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2026 Neny's Purse House. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
