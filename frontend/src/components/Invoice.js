import React, { useState } from 'react';
import { ArrowLeft, Share2, Loader } from 'lucide-react';
import axios from 'axios';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export default function Invoice({ order, onBack, userRole, onApproveOrder }) {
  const [isSharing, setIsSharing] = useState(false);

  if (!order) return null;

  // --- CONFIG: YOUR REAL IP ---
  const API_BASE = 'http://192.168.31.69:8000';

  const formatCurrency = (amount) => {
    const value = parseFloat(amount || 0);
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
  };

  // --- HELPER: Convert Blob to Base64 ---
  const blobToBase64 = (blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        // Remove the "data:application/pdf;base64," prefix
        resolve(reader.result.split(',')[1]);
      };
      reader.readAsDataURL(blob);
    });
  };

  // --- MAIN FUNCTION: Download & Share ---
  const handleDirectShare = async () => {
    setIsSharing(true);
    try {
      // 1. Request the PDF from Backend (as a Blob/File)
      const response = await axios.get(`${API_BASE}/api/invoice/${order.id}/`, {
        responseType: 'blob'
      });

      // 2. Convert to Base64 (Required for saving)
      const base64Data = await blobToBase64(response.data);

      // 3. Save file to phone's Cache directory
      const fileName = `Invoice_${order.id}.pdf`;
      const savedFile = await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Cache
      });

      // 4. Open the Native Share Dialog
      await Share.share({
        title: `Invoice #${order.id}`,
        text: `Invoice for ${order.shopName}`,
        url: savedFile.uri, // Share the local file path
        dialogTitle: 'Share Invoice via',
      });

    } catch (error) {
      alert('Share Failed: ' + error.message);
      console.error(error);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="p-4 md:p-8 bg-slate-200 min-h-full flex justify-center items-start">
      <div className="bg-white w-full max-w-4xl shadow-2xl rounded-sm p-6 md:p-12">

        {/* Header Actions */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <button onClick={onBack} className="flex items-center text-slate-500 hover:text-slate-800">
            <ArrowLeft size={18} className="mr-1"/> Back
          </button>

          <div className="flex gap-2 w-full md:w-auto">
             {userRole === 'admin' && order.status === 'PENDING' && (
               <button onClick={() => onApproveOrder(order.id)} className="bg-green-600 text-white px-6 py-2.5 rounded font-bold">Approve</button>
             )}

             {/* DIRECT SHARE BUTTON */}
             <button
               onClick={handleDirectShare}
               disabled={isSharing}
               className="flex-1 bg-blue-600 text-white px-6 py-2.5 rounded font-bold flex items-center justify-center gap-2 shadow-lg active:scale-95 transition disabled:bg-blue-400"
             >
               {isSharing ? <Loader size={18} className="animate-spin"/> : <Share2 size={18}/>}
               {isSharing ? 'Downloading...' : 'Share PDF'}
             </button>
          </div>
        </div>

        {/* Invoice Preview (No Changes Here) */}
        <div className="border-b-2 border-slate-800 pb-8 mb-8">
          <h1 className="text-3xl font-bold text-slate-900">TAX INVOICE</h1>
          <p className="text-slate-500">Preview Mode</p>
        </div>

        <div className="mb-8">
          <h3 className="font-bold text-slate-400 text-xs uppercase">Billed To</h3>
          <p className="font-bold text-lg">{order.shopName}</p>
          <p className="text-slate-600">{order.shop_details?.address}</p>
        </div>

        <table className="w-full mb-8 text-sm">
          <thead>
            <tr className="bg-slate-100 border-y border-slate-300">
              <th className="text-left py-2 px-2">Item</th>
              <th className="text-center py-2 px-2">Qty</th>
              <th className="text-right py-2 px-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, i) => (
                <tr key={i}>
                    <td className="py-2 px-2">{item.name}</td>
                    <td className="py-2 px-2 text-center">{item.qty} {item.unit}</td>
                    <td className="py-2 px-2 text-right font-bold">{formatCurrency(item.price * item.qty)}</td>
                </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-full md:w-1/2 text-right">
            <div className="text-slate-600 mb-2">Subtotal: <span className="font-bold text-black">{formatCurrency(order.total_amount)}</span></div>
            <div className="text-xl text-blue-600 font-bold">Grand Total: {formatCurrency(order.total_amount)}</div>
          </div>
        </div>

      </div>
    </div>
  );
}