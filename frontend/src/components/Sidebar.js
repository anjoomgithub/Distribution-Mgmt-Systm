import React from 'react';
import {
  LayoutDashboard, ShoppingCart, FileText,
  Package, LogOut, Store, BarChart3, X
} from 'lucide-react';

export default function Sidebar({ userRole, view, setView, onLogout, isOpen, onClose }) {
  const getButtonClass = (targetView) =>
    `w-full flex items-center p-3 rounded-lg transition-colors duration-200 ${view === targetView ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-slate-800 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-wider text-white">DISTRO<span className="text-blue-500">FLOW</span></h2>
          <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest font-bold">
            {userRole === 'admin' ? 'SUPER ADMIN' : 'FIELD STAFF'}
          </p>
        </div>
        {/* Mobile Close Button */}
        <button onClick={onClose} className="md:hidden text-slate-400 hover:text-white">
          <X size={24} />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {userRole === 'admin' && (
          <>
            <button onClick={() => { setView('dashboard'); onClose(); }} className={getButtonClass('dashboard')}>
              <BarChart3 size={20} className="mr-3" /> Dashboard
            </button>
            <button onClick={() => { setView('inventory'); onClose(); }} className={getButtonClass('inventory')}>
              <Package size={20} className="mr-3" /> Inventory & Cat
            </button>
            <button onClick={() => { setView('customers'); onClose(); }} className={getButtonClass('customers')}>
              <Store size={20} className="mr-3" /> Shops / Customers
            </button>
          </>
        )}
        <button onClick={() => { setView('pos'); onClose(); }} className={getButtonClass('pos')}>
          <ShoppingCart size={20} className="mr-3" /> New Order
        </button>
        <button onClick={() => { setView('orders'); onClose(); }} className={getButtonClass('orders')}>
          <FileText size={20} className="mr-3" /> All Orders
        </button>
      </nav>

      <div className="p-4 border-t border-slate-800 bg-slate-900/50">
        <button onClick={onLogout} className="flex items-center text-slate-400 hover:text-red-400 transition w-full p-2 rounded-lg hover:bg-slate-800">
          <LogOut size={18} className="mr-2" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* DESKTOP: Sticky Sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-900 text-white flex-col h-screen sticky top-0 border-r border-slate-800 z-30">
        <SidebarContent />
      </aside>

      {/* MOBILE: Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      {/* MOBILE: Drawer */}
      <aside className={`fixed inset-y-0 left-0 w-72 bg-slate-900 z-50 transform transition-transform duration-300 ease-in-out md:hidden shadow-2xl ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarContent />
      </aside>
    </>
  );
}