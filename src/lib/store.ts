import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PurseItem {
  id: string;
  name: string;
  description: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  quantity: number;
  image: string;
  purchaseDate: string;
  lowStockThreshold: number;
}

export interface BillItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Bill {
  id: string;
  billNumber: string;
  customerName: string;
  mobileNumber: string;
  billDate: string;
  deliveryAddress: string;
  items: BillItem[];
  subtotal: number;
  discountPercentage: number;
  discountAmount: number;
  totalAmount: number;
  staffMember: string;
}

interface PurseStore {
  // Inventory
  purses: PurseItem[];
  addPurse: (purse: Omit<PurseItem, 'id'>) => void;
  updatePurse: (id: string, purse: Partial<PurseItem>) => void;
  deletePurse: (id: string) => void;
  getPurse: (id: string) => PurseItem | undefined;
  getTotalInventoryCount: () => number;
  getTotalInventoryValue: () => number;
  getTotalNetProfit: () => number;
  getLowStockItems: () => PurseItem[];

  // Bills
  bills: Bill[];
  addBill: (bill: Omit<Bill, 'id' | 'billNumber'>) => void;
  updateBill: (id: string, bill: Partial<Bill>) => void;
  deleteBill: (id: string) => void;
  getBill: (id: string) => Bill | undefined;
  searchBills: (query: string, searchType: 'number' | 'customer' | 'mobile' | 'date') => Bill[];
  getBillsByDateRange: (startDate: string, endDate: string) => Bill[];
  getBillsByStaffMember: (staffMember: string) => Bill[];
  getNextBillNumber: () => string;
  getTotalSalesProfit: () => number;
  getTotalCostOfGoodsSold: () => number;
}

export const usePurseStore = create<PurseStore>()(
  persist(
    (set, get) => ({
      purses: [],
      bills: [],

      // Purse methods
      addPurse: (purse) =>
        set((state) => ({
          purses: [...state.purses, { ...purse, id: Date.now().toString() }],
        })),

      updatePurse: (id, updatedPurse) =>
        set((state) => ({
          purses: state.purses.map((p) => (p.id === id ? { ...p, ...updatedPurse } : p)),
        })),

      deletePurse: (id) =>
        set((state) => ({
          purses: state.purses.filter((p) => p.id !== id),
        })),

      getPurse: (id) => {
        const state = get();
        return state.purses.find((p) => p.id === id);
      },

      getTotalInventoryCount: () => {
        const state = get();
        return state.purses.reduce((total, p) => total + p.quantity, 0);
      },

      getTotalInventoryValue: () => {
        const state = get();
        return state.purses.reduce((total, p) => total + (p.costPrice * p.quantity), 0);
      },

      getTotalNetProfit: () => {
        const state = get();
        return state.purses.reduce((total, p) => total + ((p.sellingPrice - p.costPrice) * p.quantity), 0);
      },

      getLowStockItems: () => {
        const state = get();
        return state.purses.filter((p) => p.quantity <= p.lowStockThreshold);
      },

      // Bill methods
      addBill: (bill) =>
        set((state) => ({
          bills: [
            ...state.bills,
            {
              ...bill,
              id: Date.now().toString(),
              billNumber: state.getNextBillNumber(),
            },
          ],
        })),

      updateBill: (id, updatedBill) =>
        set((state) => ({
          bills: state.bills.map((b) => (b.id === id ? { ...b, ...updatedBill } : b)),
        })),

      deleteBill: (id) =>
        set((state) => ({
          bills: state.bills.filter((b) => b.id !== id),
        })),

      getBill: (id) => {
        const state = get();
        return state.bills.find((b) => b.id === id);
      },

      searchBills: (query, searchType) => {
        const state = get();
        return state.bills.filter((bill) => {
          switch (searchType) {
            case 'number':
              return bill.billNumber.toLowerCase().includes(query.toLowerCase());
            case 'customer':
              return bill.customerName.toLowerCase().includes(query.toLowerCase());
            case 'mobile':
              return bill.mobileNumber.includes(query);
            case 'date':
              return bill.billDate === query;
            default:
              return true;
          }
        });
      },

      getBillsByDateRange: (startDate, endDate) => {
        const state = get();
        return state.bills.filter((bill) => {
          const billDate = new Date(bill.billDate);
          const start = new Date(startDate);
          const end = new Date(endDate);
          return billDate >= start && billDate <= end;
        });
      },

      getBillsByStaffMember: (staffMember) => {
        const state = get();
        return state.bills.filter((bill) => bill.staffMember === staffMember);
      },

      getNextBillNumber: () => {
        const state = get();
        const lastBill = state.bills.sort((a, b) => parseInt(b.billNumber) - parseInt(a.billNumber))[0];
        const nextNumber = lastBill ? parseInt(lastBill.billNumber) + 1 : 1001;
        return nextNumber.toString();
      },

      getTotalSalesProfit: () => {
        const state = get();
        return state.bills.reduce((totalProfit, bill) => {
          const billProfit = bill.items.reduce((profit, item) => {
            const purse = state.purses.find((p) => p.id === item.productId);
            if (purse) {
              const itemProfit = (item.price - purse.costPrice) * item.quantity;
              return profit + itemProfit;
            }
            return profit;
          }, 0);
          return totalProfit + billProfit;
        }, 0);
      },

      getTotalCostOfGoodsSold: () => {
        const state = get();
        return state.bills.reduce((totalCost, bill) => {
          const billCost = bill.items.reduce((cost, item) => {
            const purse = state.purses.find((p) => p.id === item.productId);
            if (purse) {
              const itemCost = purse.costPrice * item.quantity;
              return cost + itemCost;
            }
            return cost;
          }, 0);
          return totalCost + billCost;
        }, 0);
      },
    }),
    {
      name: 'purse-house-store',
    }
  )
);
