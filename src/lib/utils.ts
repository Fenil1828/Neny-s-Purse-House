import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Bill } from './store';

export const generateBillPDF = async (bill: Bill, elementId: string): Promise<void> => {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      console.error('Element not found');
      return;
    }

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    pdf.save(`Bill_${bill.billNumber}.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
  }
};

export const getWhatsAppShareLink = (bill: Bill): string => {
  const message = `
*Neny's Purse House*
Bill #${bill.billNumber}
Customer: ${bill.customerName}
Date: ${bill.billDate}
Total Amount: ₹${bill.totalAmount}
Thank you for shopping!
  `.trim();

  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${bill.mobileNumber}?text=${encodedMessage}`;
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};
