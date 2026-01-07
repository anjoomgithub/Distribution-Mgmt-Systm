import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, LayoutDashboard, Menu, User, Lock } from 'lucide-react';

// Components
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Shops from './components/Shops';
import POS from './components/POS';
import Orders from './components/Orders';
import Invoice from './components/Invoice';

// API Configuration
const API = axios.create({ baseURL: 'http://localhost:8000/api/' });

function App() {
  const [view, setView] = useState('login');
  const [userRole, setUserRole] = useState(null);

  // Mobile Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Login Inputs
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Data State
  const [shops, setShops] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);

  const [currentOrder, setCurrentOrder] = useState(null);
  const [previousView, setPreviousView] = useState('dashboard');

  useEffect(() => {
    if (view !== 'login') fetchData();
  }, [view]);

  const fetchData = async () => {
    try {
      const [s, p, c, o] = await Promise.all([
        API.get('shops/'),
        API.get('products/'),
        API.get('categories/'),
        API.get('orders/')
      ]);
      setShops(s.data);
      setProducts(p.data);
      setCategories(c.data);
      setOrders(o.data);
    } catch (err) {
      console.error("Failed to load data", err);
    }
  };

  // --- HANDLERS (Same as before) ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await API.post('login/', { username, password });
      if (res.data.status === 'success') {
        setUserRole(res.data.role);
        setView(res.data.role === 'admin' ? 'dashboard' : 'pos');
      }
    } catch (err) {
      if (err.response && err.response.status === 401) {
        setLoginError('Invalid Username or Password');
      } else {
        setLoginError('Network Error: Check Server Connection');
        console.error("Login failed:", err);
      }
    }
  };

  const handleSaveProduct = async (product) => {
    try {
      if (product.id && products.find(p => p.id === product.id)) {
        await API.put(`products/${product.id}/`, product);
      } else {
        await API.post('products/', product);
      }
      fetchData();
    } catch (e) { alert("Error saving product"); }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Delete product?")) return;
    try { await API.delete(`products/${id}/`); fetchData(); } catch (e) { alert("Error deleting"); }
  };

  const handleAddCategory = async (name) => {
    try { await API.post('categories/', { name }); fetchData(); } catch (e) { alert("Error adding category"); }
  };

  const handleDeleteCategory = async (id) => {
    try { await API.delete(`categories/${id}/`); fetchData(); } catch (e) { alert("Error deleting category"); }
  };

  const handleSaveShop = async (shop) => {
    try {
      if (shop.id && shops.find(s => s.id === shop.id)) {
        await API.put(`shops/${shop.id}/`, shop);
      } else {
        await API.post('shops/', shop);
      }
      fetchData();
    } catch (e) { alert("Error saving shop"); }
  };

  const handleDeleteShop = async (id) => {
    if (!window.confirm("Delete shop?")) return;
    try { await API.delete(`shops/${id}/`); fetchData(); } catch (e) { alert("Error deleting"); }
  };

  const handlePlaceOrder = async (orderData) => {
    try {
      const res = await API.post('orders/', orderData);
      alert('Order Success!');
      fetchData();
      setCurrentOrder(res.data);
      setPreviousView('pos');
      setView('invoice');
    } catch (err) {
      alert('Error placing order');
    }
  };

  const handleViewInvoice = (order) => {
    setCurrentOrder(order);
    setPreviousView(view);
    setView('invoice');
  };

  const handleApproveOrder = async (orderId) => {
    try { await API.patch(`orders/${orderId}/`, { status: 'APPROVED' }); fetchData(); }
    catch (e) { alert("Error approving order"); }
  };

  // Login View
  if (view === 'login') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-extrabold text-blue-600 tracking-tighter">DISTRO<span className="text-slate-800">FLOW</span></h1>
            <p className="text-slate-500 mt-2">Sign in to your account</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-3 text-slate-400" size={20} />
                <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full pl-10 p-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter username" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-slate-400" size={20} />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full pl-10 p-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter password" required />
              </div>
            </div>
            {loginError && <div className="text-red-500 text-sm text-center font-bold bg-red-50 p-2 rounded">{loginError}</div>}
            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-200">Login to System</button>
          </form>
        </div>
      </div>
    );
  }

  // MAIN LAYOUT
  return (
    <div className="min-h-screen bg-slate-100 font-sans flex text-slate-800">

      {/* Responsive Sidebar */}
      <Sidebar
        userRole={userRole}
        view={view}
        setView={setView}
        onLogout={() => { setView('login'); setUsername(''); setPassword(''); }}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex-1 overflow-hidden h-screen relative flex flex-col">
        {/* MOBILE HEADER - Only shows on mobile */}
        <div className="md:hidden bg-white p-4 flex items-center justify-between shadow-sm z-20 sticky top-0">
          <button onClick={() => setIsSidebarOpen(true)} className="text-slate-700 p-2 hover:bg-slate-100 rounded-full">
            <Menu size={24} />
          </button>
          <span className="font-extrabold text-lg tracking-tight text-blue-900">DISTRO<span className="text-blue-600">FLOW</span></span>
          <div className="w-8"></div> {/* Spacer for centering */}
        </div>

        {/* SCROLLABLE CONTENT AREA */}
        <div className="flex-1 overflow-auto bg-slate-100">
          {view === 'dashboard' && <Dashboard orders={orders} products={products} shops={shops} />}

          {view === 'inventory' && (
            <Inventory
              products={products}
              categories={categories}
              onAddCategory={handleAddCategory}
              onDeleteCategory={handleDeleteCategory}
              onSaveProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
            />
          )}

          {view === 'customers' && (
            <Shops
              shops={shops}
              orders={orders}
              onAddShop={handleSaveShop}
              onEditShop={handleSaveShop}
              onDeleteShop={handleDeleteShop}
              onViewInvoice={handleViewInvoice}
            />
          )}

          {view === 'pos' && (
            <POS
              shops={shops}
              products={products}
              categories={categories}
              onPlaceOrder={handlePlaceOrder}
            />
          )}

          {view === 'orders' && (
            <Orders
              orders={orders}
              onViewInvoice={handleViewInvoice}
            />
          )}

          {view === 'invoice' && (
            <Invoice
              order={currentOrder}
              userRole={userRole}
              onApproveOrder={handleApproveOrder}
              onBack={() => setView(previousView)}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;