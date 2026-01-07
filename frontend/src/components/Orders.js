import React, { useState, useMemo } from 'react';
import { Calendar } from 'lucide-react';

export default function Orders({ orders, onViewInvoice }) {
  const [filterDate, setFilterDate] = useState("");

  const formatCurrency = (amount) => {
    const val = parseFloat(amount || 0);
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  };

  const displayOrders = useMemo(() => {
    if (!filterDate) return orders;
    return orders.filter(o => o.date === filterDate);
  }, [orders, filterDate]);

  const StatusBadge = ({ status }) => {
    const styles = {
      PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
      APPROVED: "bg-blue-100 text-blue-800 border-blue-200",
      DELIVERED: "bg-green-100 text-green-800 border-green-200",
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-bold border ${styles[status] || styles.PENDING}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="p-4 md:p-8 pb-24">
      {/* RESPONSIVE HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Order Master List</h1>
        <div className="w-full md:w-auto flex items-center bg-white p-2 rounded-xl border border-slate-300 shadow-sm">
          <Calendar size={20} className="text-slate-500 mr-2 ml-1"/>
          <input
            type="date"
            className="flex-1 outline-none text-slate-700 bg-transparent py-1"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
          {filterDate && <button onClick={() => setFilterDate("")} className="ml-2 text-xs text-red-500 font-bold px-2">Clear</button>}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {displayOrders.length === 0 ? (
          <div className="p-10 text-center text-slate-400">No orders found {filterDate ? `for ${filterDate}` : ''}.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
                <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase">Order ID</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase">Date</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase">Shop Name</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Amount</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Status</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Action</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                {displayOrders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-50">
                    <td className="p-4 font-mono text-sm text-slate-500">#{order.id}</td>
                    <td className="p-4 text-sm text-slate-600">{order.date}</td>
                    <td className="p-4 font-bold text-slate-800">{order.shopName}</td>
                    <td className="p-4 font-bold text-right">{formatCurrency(order.total_amount)}</td>
                    <td className="p-4 text-center"><StatusBadge status={order.status} /></td>
                    <td className="p-4 text-center">
                        <button onClick={() => onViewInvoice(order)} className="text-blue-600 hover:text-blue-800 text-sm font-bold underline">View Bill</button>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}