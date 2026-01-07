import React, { useState, useMemo } from 'react';
import { Search, ShoppingCart, Package, Trash2, CheckCircle, Plus, ChevronDown } from 'lucide-react';

export default function POS({ shops, products, categories, onPlaceOrder }) {
  const [selectedShop, setSelectedShop] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

  const filteredProducts = useMemo(() => {
    let result = products;
    if (selectedCategory !== 'ALL') {
      // --- FIX: Filter by 'category' ID ---
      result = result.filter(p => p.category === parseInt(selectedCategory));
    }
    if (searchTerm) {
      result = result.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    return result;
  }, [products, selectedCategory, searchTerm]);

  const addToCart = (product) => {
    const newItem = {
      ...product,
      cartId: Math.random(),
      qty: 1,
      // --- FIX: Use snake_case fields ---
      unit: product.sec_unit,
      price: product.price_sec
    };
    setCart([...cart, newItem]);
  };

  const updateCartItem = (cartId, updates) => {
    setCart(cart.map(item => {
        if (item.cartId !== cartId) return item;
        return { ...item, ...updates };
    }));
  };

  const handleUnitChange = (item, newUnit) => {
      // --- FIX: Unit logic using snake_case ---
      const newPrice = newUnit === item.base_unit ? item.price_base : item.price_sec;
      updateCartItem(item.cartId, { unit: newUnit, price: newPrice });
  };

  const calculateTotal = () => cart.reduce((sum, item) => sum + (item.price * (item.qty || 0)), 0);

  const handlePlaceOrder = () => {
    if (!selectedShop || cart.length === 0) return;
    const shopObj = shops.find(s => s.id == selectedShop);

    const newOrder = {
        shop: shopObj.id,
        items: cart.map(i => ({ product: i.id, qty: i.qty, unit: i.unit, price: i.price })),
        total_amount: calculateTotal()
    };

    onPlaceOrder(newOrder);
    setCart([]);
    setSelectedShop('');
    setIsMobileCartOpen(false);
  };

  const CartContent = () => (
    <div className="flex flex-col h-full bg-white shadow-xl">
      <div className="p-5 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
         <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <ShoppingCart size={20} className="text-blue-600"/> Current Order
         </h3>
         <button onClick={() => setIsMobileCartOpen(false)} className="md:hidden p-2 bg-slate-200 rounded-full text-slate-600">
           <ChevronDown size={20} />
         </button>
      </div>
      <div className="flex-1 overflow-auto p-4 space-y-3">
         {selectedShop && <div className="text-xs font-bold text-blue-600 bg-blue-50 p-2 rounded mb-2 border border-blue-100">Billing to: {shops.find(s=>s.id == selectedShop)?.name}</div>}
         {cart.length === 0 ?
            <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                <Package size={48} className="mb-2 opacity-20"/>
                <p>Cart is empty</p>
            </div> :
            cart.map((item) => (
              <div key={item.cartId} className="border border-slate-100 rounded-lg p-3 shadow-sm bg-white">
                <div className="flex justify-between mb-2">
                    <span className="font-bold text-slate-700 text-sm line-clamp-1">{item.name}</span>
                    <span className="font-bold text-slate-900">{formatCurrency(item.price * item.qty)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <input type="number" className="w-14 border rounded p-1 text-center text-sm font-bold" value={item.qty} onChange={(e) => updateCartItem(item.cartId, { qty: parseFloat(e.target.value) })} />
                  <select className="border rounded p-1 text-xs bg-slate-50 font-medium flex-1" value={item.unit} onChange={(e) => handleUnitChange(item, e.target.value)}>
                    <option value={item.base_unit}>{item.base_unit} ({formatCurrency(item.price_base)})</option>
                    <option value={item.sec_unit}>{item.sec_unit} ({formatCurrency(item.price_sec)})</option>
                  </select>
                  <button onClick={() => setCart(cart.filter(i => i.cartId !== item.cartId))} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={16}/></button>
                </div>
              </div>
            ))
         }
      </div>
      <div className="p-5 bg-slate-50 border-t border-slate-200">
          <div className="flex justify-between text-xl font-extrabold text-slate-800 mb-4">
              <span>Total</span>
              <span className="text-blue-600">{formatCurrency(calculateTotal())}</span>
          </div>
          <button onClick={handlePlaceOrder} disabled={!selectedShop || cart.length === 0} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-200 transition active:scale-95">
              <CheckCircle size={20} /> Confirm Order
          </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-64px)] md:h-full relative overflow-hidden">
      <div className="w-full md:w-2/3 flex flex-col h-full bg-slate-100">
        <div className="p-4 bg-white shadow-sm z-10 space-y-3">
            <select className={`w-full p-3 border rounded-xl font-bold outline-none focus:ring-2 focus:ring-blue-500 ${!selectedShop ? 'border-red-300 bg-red-50 text-red-500' : 'border-slate-300 bg-white text-slate-800'}`} onChange={(e) => setSelectedShop(e.target.value)} value={selectedShop}>
              <option value="">{selectedShop ? 'Change Customer...' : 'Select Customer (Required)*'}</option>
              {shops.map(shop => (<option key={shop.id} value={shop.id}>{shop.name} - {shop.route}</option>))}
            </select>
            <div className="relative">
                <Search className="absolute left-3 top-3.5 text-slate-400" size={20}/>
                <input type="text" placeholder="Search products..." className="w-full pl-10 p-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 transition" onChange={e => setSearchTerm(e.target.value)} />
            </div>
        </div>

        <div className="bg-white border-b border-slate-100 py-3 px-4 overflow-x-auto whitespace-nowrap scrollbar-hide">
           <div className="flex space-x-2">
            <button onClick={() => setSelectedCategory('ALL')} className={`px-4 py-2 rounded-full text-sm font-bold transition ${selectedCategory === 'ALL' ? 'bg-slate-800 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>All</button>
            {categories.map(cat => (
              <button key={cat.id} onClick={() => setSelectedCategory(cat.id)} className={`px-4 py-2 rounded-full text-sm font-bold transition ${selectedCategory === cat.id ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{cat.name}</button>
            ))}
           </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-24 md:pb-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredProducts.map(product => (
              <div key={product.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between active:scale-[0.98] transition-transform duration-100">
                <div>
                  <div className="flex justify-between items-start mb-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50 px-2 py-0.5 rounded">{categories.find(c => c.id === product.category)?.name}</div>
                      <div className="text-[10px] font-mono text-slate-300">{product.sku}</div>
                  </div>
                  <h3 className="font-bold text-slate-800 leading-tight mb-2 line-clamp-2">{product.name}</h3>
                  <div className="flex flex-wrap gap-1 mb-3">
                     <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-1 rounded font-bold">1 {product.base_unit} = {formatCurrency(product.price_base)}</span>
                     <span className="text-[10px] bg-green-50 text-green-700 px-2 py-1 rounded font-bold">1 {product.sec_unit} = {formatCurrency(product.price_sec)}</span>
                  </div>
                </div>
                <button onClick={() => addToCart(product)} className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 font-bold flex items-center justify-center gap-2 shadow-sm">
                    <Plus size={18} /> Add
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="hidden md:block w-1/3 border-l border-slate-200 h-full">
         <CartContent />
      </div>

      <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20">
         <button onClick={() => setIsMobileCartOpen(true)} className="w-full bg-slate-900 text-white p-4 rounded-xl flex justify-between items-center shadow-lg active:scale-95 transition">
             <div className="flex items-center gap-3">
                 <div className="bg-blue-500 text-white px-2 py-1 rounded text-xs font-bold">{cart.length}</div>
                 <span className="font-bold">View Cart</span>
             </div>
             <span className="font-bold text-lg">{formatCurrency(calculateTotal())}</span>
         </button>
      </div>

      {isMobileCartOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-white animate-in slide-in-from-bottom duration-300">
           <CartContent />
        </div>
      )}
    </div>
  );
}