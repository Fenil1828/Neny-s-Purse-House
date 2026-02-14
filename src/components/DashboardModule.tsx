'use client';

import React from 'react';
import { usePurseStore } from '@/lib/store';
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function DashboardModule() {
  const { purses, bills, getTotalInventoryCount, getLowStockItems, getTotalSalesProfit } = usePurseStore();

  const totalInventory = getTotalInventoryCount();
  const lowStockItems = getLowStockItems();
  const totalRevenue = bills.reduce((sum, bill) => sum + bill.totalAmount, 0);
  const totalProducts = purses.length;
  const totalSalesProfit = getTotalSalesProfit();

  // Calculate monthly stats
  const currentMonthBills = bills.filter((bill) => {
    const billDate = new Date(bill.billDate);
    const now = new Date();
    return billDate.getMonth() === now.getMonth() && billDate.getFullYear() === now.getFullYear();
  });

  const currentMonthRevenue = currentMonthBills.reduce((sum, bill) => sum + bill.totalAmount, 0);

  // Recent bills
  const recentBills = [...bills].sort((a, b) => new Date(b.billDate).getTime() - new Date(a.billDate).getTime()).slice(0, 5);

  // Staff performance
  const staffPerformance = Object.entries(
    bills.reduce(
      (acc, bill) => {
        if (!acc[bill.staffMember]) {
          acc[bill.staffMember] = { count: 0, revenue: 0 };
        }
        acc[bill.staffMember].count += 1;
        acc[bill.staffMember].revenue += bill.totalAmount;
        return acc;
      },
      {} as Record<string, { count: number; revenue: number }>
    )
  ).map(([name, data]) => ({ name, ...data }));

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* Total Revenue */}
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 sm:p-6 border border-green-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 font-semibold text-xs sm:text-sm">Total Revenue</h3>
            <TrendingUp className="text-green-600" size={20} />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-green-700">{formatCurrency(totalRevenue)}</p>
          <p className="text-xs text-green-600 mt-2">All time sales</p>
        </div>

        {/* Net Profit */}
        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-lg p-4 sm:p-6 border border-emerald-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 font-semibold text-xs sm:text-sm">Net Profit</h3>
            <TrendingUp className="text-emerald-600" size={20} />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-emerald-700">{formatCurrency(totalSalesProfit)}</p>
          <p className="text-xs text-emerald-600 mt-2">Sold items - Cost = Profit</p>
        </div>

        {/* Total Products */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 sm:p-6 border border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 font-semibold text-xs sm:text-sm">Total Products</h3>
            <CheckCircle className="text-blue-600" size={20} />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-blue-700">{totalProducts}</p>
          <p className="text-xs text-blue-600 mt-2">Unique items</p>
        </div>

        {/* Total Stock */}
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 sm:p-6 border border-purple-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 font-semibold text-xs sm:text-sm">Total Stock</h3>
            <CheckCircle className="text-purple-600" size={20} />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-purple-700">{totalInventory}</p>
          <p className="text-xs text-purple-600 mt-2">Units in inventory</p>
        </div>

        {/* Low Stock Alert */}
        <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4 sm:p-6 border border-red-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 font-semibold text-xs sm:text-sm">Low Stock</h3>
            <AlertTriangle className="text-red-600" size={20} />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-red-700">{lowStockItems.length}</p>
          <p className="text-xs text-red-600 mt-2">Items need restocking</p>
        </div>
      </div>

      {/* Monthly Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {/* Current Month Revenue */}
        <div className="bg-white rounded-lg p-4 sm:p-6 border border-gray-200">
          <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4">This Month</h3>
          <div className="space-y-3 sm:space-y-4">
            <div>
              <p className="text-gray-600 text-xs sm:text-sm">Revenue</p>
              <p className="text-xl sm:text-2xl font-bold text-green-700">{formatCurrency(currentMonthRevenue)}</p>
            </div>
            <div>
              <p className="text-gray-600 text-xs sm:text-sm">Bills Created</p>
              <p className="text-2xl font-bold text-blue-700">{currentMonthBills.length}</p>
            </div>
          </div>
        </div>

        {/* Staff Performance */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Staff Performance</h3>
          <div className="space-y-3">
            {staffPerformance.map((staff) => (
              <div key={staff.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-900">{staff.name}</p>
                  <p className="text-xs text-gray-600">{staff.count} bills</p>
                </div>
                <p className="font-bold text-green-700">{formatCurrency(staff.revenue)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low Stock Items */}
      {lowStockItems.length > 0 && (
        <div className="bg-red-50 rounded-lg p-6 border border-red-200">
          <h3 className="text-lg font-bold text-red-900 mb-4">Low Stock Items - Action Required</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lowStockItems.map((item) => (
              <div key={item.id} className="bg-white p-4 rounded-lg border border-red-200">
                <p className="font-semibold text-gray-900">{item.name}</p>
                <p className="text-sm text-gray-600 mt-1">{item.category}</p>
                <div className="flex items-center justify-between mt-3">
                  <div>
                    <p className="text-xs text-gray-600">Stock Left</p>
                    <p className="text-lg font-bold text-red-600">{item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-600">Threshold</p>
                    <p className="text-lg font-bold text-gray-900">{item.lowStockThreshold}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Bills */}
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Bills</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">Bill #</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">Customer</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">Date</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-900">Amount</th>
                <th className="px-4 py-3 text-center font-semibold text-gray-900">Staff</th>
              </tr>
            </thead>
            <tbody>
              {recentBills.length > 0 ? (
                recentBills.map((bill) => (
                  <tr key={bill.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-semibold text-amber-600">#{bill.billNumber}</td>
                    <td className="px-4 py-3 text-gray-900">{bill.customerName}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(bill.billDate)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-green-700">
                      {formatCurrency(bill.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
                        {bill.staffMember}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    No bills yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
