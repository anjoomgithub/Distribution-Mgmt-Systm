import React, { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, stop, linearGradient
} from 'recharts';
import { TrendingUp, IndianRupee, ShoppingBag, Package, Users } from 'lucide-react';

export default function Dashboard({ orders, products, shops }) {
  const totalRevenue = orders.reduce((acc, curr) => acc + parseFloat(curr.total_amount || 0), 0);

  const chartData = useMemo(() => {
    const grouped = orders.reduce((acc, order) => {
      const date = order.date;
      acc[date] = (acc[date] || 0) + parseFloat(order.total_amount || 0);
      return acc;
    }, {});

    const data = Object.keys(grouped).map(date => ({
      date: date,
      sales: grouped[date]
    })).sort((a,b) => new Date(a.date) - new Date(b.date));

    if (data.length === 0) return [{ date: 'No Data', sales: 0 }];
    return data;
  }, [orders]);

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 transition hover:-translate-y-1 duration-300">
      <div className={`p-4 rounded-xl ${color} text-white shadow-lg`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      </div>
    </div>
  );

  return (
    <div className="p-4 md:p-8 bg-slate-50/50 min-h-screen pb-24">
      {/* RESPONSIVE HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Dashboard</h1>
          <p className="text-slate-500 mt-1">Real-time distribution overview</p>
        </div>
        <div className="text-left md:text-right">
          <p className="text-sm font-bold text-slate-400">Current Status</p>
          <div className="flex items-center gap-2 text-green-600 font-bold bg-green-50 px-3 py-1 rounded-full mt-1 w-fit">
             <TrendingUp size={16}/> System Healthy
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Revenue"
          value={new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(totalRevenue)}
          icon={IndianRupee}
          color="bg-gradient-to-br from-blue-500 to-blue-700"
        />
        <StatCard title="Total Orders" value={orders.length} icon={ShoppingBag} color="bg-gradient-to-br from-purple-500 to-purple-700"/>
        <StatCard title="Products" value={products.length} icon={Package} color="bg-gradient-to-br from-emerald-500 to-emerald-700"/>
        <StatCard title="Active Shops" value={shops.length} icon={Users} color="bg-gradient-to-br from-orange-500 to-orange-700"/>
      </div>

      <div className="bg-white p-4 md:p-8 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-xl text-slate-800">Sales Velocity</h3>
        </div>
        <div className="h-64 md:h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={(val) => `₹${val}`} />
              <Tooltip contentStyle={{ borderRadius: '12px' }} />
              <Area type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}