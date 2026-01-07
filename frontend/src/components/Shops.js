import React, { useState, useMemo } from 'react';
import { History, ArrowLeft, Plus, Edit2, Trash2 } from 'lucide-react';

export default function Shops({ shops, orders, onAddShop, onEditShop, onDeleteShop, onViewInvoice }) {
  const [selectedHistoryShop, setSelectedHistoryShop] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingShop, setEditingShop] = useState(null);

  const formatCurrency = (amount) => {
    const val = parseFloat(amount || 0);
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  };

  const shopHistoryOrders = useMemo(() => {
    if (!selectedHistoryShop) return [];
    return orders.filter(o => o.shop === selectedHistoryShop.id).sort((a,b) => new Date(b.date) - new Date(a.date));
  }, [orders, selectedHistoryShop]);

  const shopLifetimeValue = useMemo(() => {
    return shopHistoryOrders.reduce((acc, curr) => acc + parseFloat(curr.total_amount || 0), 0);
  }, [shopHistoryOrders]);

  const handleSave = (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const newShop = {
        id: editingShop ? editingShop.id : undefined,
        name: formData.get('name'),
        owner: formData.get('owner'),
        address: formData.get('address'),
        gst: formData.get('gst'),
        route: formData.get('route'),
      };
      if(editingShop) onEditShop(newShop);
      else onAddShop(newShop);
      setIsFormOpen(false);
      setEditingShop(null);
  };

  if (selectedHistoryShop) {
    return (
       <div className="p-4 md:p-8 pb-24">
         <button onClick={() => setSelectedHistoryShop(null)} className="flex items-center text-slate-500 hover:text-slate-800 mb-6 px-2 py-1 rounded hover:bg-slate-100 w-fit">
            <ArrowLeft size={20} className="mr-1"/> Back to Shops
         </button>

         <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
               <h1 className="text-3xl font-bold text-slate-800 mb-2">{selectedHistoryShop.name}</h1>
               <p className="text-slate-500 text-sm mb-1">{selectedHistoryShop.address}</p>
               <div className="flex gap-2 mt-2">
                 <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold">GST: {selectedHistoryShop.gst}</span>
                 <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold">Owner: {selectedHistoryShop.owner}</span>
               </div>
            </div>
            <div className="text-left md:text-right w-full md:w-auto bg-green-50 md:bg-transparent p-4 md:p-0 rounded-xl">
               <div className="text-sm text-slate-500 mb-1">Lifetime Total Sales</div>
               <div className="text-4xl font-bold text-green-600">{formatCurrency(shopLifetimeValue)}</div>
               <div className="text-sm text-slate-400 mt-2">Total Orders: {shopHistoryOrders.length}</div>
            </div>
         </div>

         <h2 className="text-xl font-bold mb-4 px-2">Transaction History</h2>
         <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left whitespace-nowrap">
                <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase">Date</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase">Invoice No</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Amount</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Status</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {shopHistoryOrders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-50">
                        <td className="p-4 text-sm text-slate-800 font-bold">{order.date}</td>
                        <td className="p-4 font-mono text-sm text-slate-500">#{order.id}</td>
                        <td className="p-4 font-bold text-right">{formatCurrency(order.total_amount)}</td>
                        <td className="p-4 text-center"><span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold">{order.status}</span></td>
                        <td className="p-4 text-center"><button onClick={() => onViewInvoice(order)} className="text-blue-600 font-bold text-sm underline">View Bill</button></td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
         </div>
       </div>
    );
  }

  return (
    <div className="p-4 md:p-8 pb-24">
      {/* RESPONSIVE HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Shop Database</h1>
        <button
            onClick={() => { setEditingShop(null); setIsFormOpen(true); }}
            className="w-full md:w-auto bg-blue-600 text-white px-4 py-3 rounded-xl flex items-center justify-center hover:bg-blue-700 font-bold shadow-sm active:scale-95 transition"
        >
            <Plus size={20} className="mr-2"/> Add Shop
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase">Shop Name</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase">Route</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">History</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {shops.map(s => (
                <tr key={s.id} className="hover:bg-slate-50">
                    <td className="p-4 font-bold text-slate-800">{s.name}<div className="text-xs text-slate-400 font-normal">{s.owner}</div></td>
                    <td className="p-4 text-sm text-slate-600"><span className="bg-slate-100 px-2 py-1 rounded text-xs font-bold">{s.route}</span></td>
                    <td className="p-4 text-center">
                    <button onClick={() => setSelectedHistoryShop(s)} className="text-purple-600 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center mx-auto">
                        <History size={16} className="mr-1"/> Ledger
                    </button>
                    </td>
                    <td className="p-4 flex justify-center gap-2">
                    <button onClick={() => { setEditingShop(s); setIsFormOpen(true); }} className="text-blue-600 bg-blue-50 hover:bg-blue-100 p-2 rounded-lg"><Edit2 size={18}/></button>
                    <button onClick={() => onDeleteShop(s.id)} className="text-red-600 bg-red-50 hover:bg-red-100 p-2 rounded-lg"><Trash2 size={18}/></button>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <h2 className="text-2xl font-bold mb-6 text-slate-800">{editingShop ? 'Edit Shop' : 'Add New Shop'}</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Shop Name</label>
                  <input name="name" defaultValue={editingShop?.name} placeholder="e.g. City Supermarket" className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>
              <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Owner Name</label>
                  <input name="owner" defaultValue={editingShop?.owner} placeholder="e.g. Mr. Sharma" className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>
              <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Full Address</label>
                  <input name="address" defaultValue={editingShop?.address} placeholder="Address" className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">GST Number</label>
                    <input name="gst" defaultValue={editingShop?.gst} placeholder="GSTIN..." className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
                 </div>
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Route</label>
                    <input name="route" defaultValue={editingShop?.route} placeholder="e.g. North-01" className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" required />
                 </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsFormOpen(false)} className="flex-1 py-3.5 text-slate-600 font-bold hover:bg-slate-100 rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200">Save Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}