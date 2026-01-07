import React, { useState } from 'react';
import { Plus, X, Edit2, Trash2 } from 'lucide-react';

export default function Inventory({ products, categories, onAddCategory, onDeleteCategory, onSaveProduct, onDeleteProduct }) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const productData = {
      id: editingProduct ? editingProduct.id : undefined,
      name: formData.get('name'),
      sku: formData.get('sku'),
      stock: parseFloat(formData.get('stock')),
      category: formData.get('categoryId'),
      base_unit: formData.get('baseUnit'),
      sec_unit: formData.get('secUnit'),
      price_base: parseFloat(formData.get('priceBase')),
      price_sec: parseFloat(formData.get('priceSec')),
    };
    onSaveProduct(productData);
    setIsFormOpen(false);
    setEditingProduct(null);
  };

  return (
    <div className="p-4 md:p-8 pb-24">
      {/* RESPONSIVE HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Inventory Master</h1>
        <button
          onClick={() => { setEditingProduct(null); setIsFormOpen(true); }}
          className="w-full md:w-auto bg-blue-600 text-white px-4 py-3 rounded-xl flex items-center justify-center hover:bg-blue-700 font-bold shadow-sm active:scale-95 transition"
        >
          <Plus size={20} className="mr-2"/> Add Product
        </button>
      </div>

      {/* Category Management */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 overflow-x-auto">
        <div className="flex flex-wrap gap-2 items-center">
          {categories.map(cat => (
            <div key={cat.id} className="group relative flex items-center bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              <span className="font-semibold text-sm text-slate-700 mr-2 whitespace-nowrap">{cat.name}</span>
              <button onClick={() => onDeleteCategory(cat.id)} className="text-slate-400 hover:text-red-500 p-1"><X size={14}/></button>
            </div>
          ))}
          <form onSubmit={(e) => { e.preventDefault(); onAddCategory(e.target.cat.value); e.target.reset(); }} className="flex items-center gap-2 flex-1 min-w-[200px]">
            <input name="cat" placeholder="New Category..." className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
            <button type="submit" className="bg-slate-800 text-white p-2 rounded-lg hover:bg-black"><Plus size={16}/></button>
          </form>
        </div>
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase">Product Name</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase">SKU</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Stock</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Price</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="p-4 font-bold text-slate-800">
                    <div className="flex flex-col">
                      <span>{p.name}</span>
                      <span className="text-[10px] font-normal text-slate-500 bg-slate-100 w-fit px-1 rounded mt-0.5">{p.category_name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-sm font-mono text-slate-500">{p.sku}</td>
                  <td className="p-4 text-sm text-right font-bold">{p.stock} <span className="text-xs font-normal text-slate-400">{p.base_unit}</span></td>
                  <td className="p-4 text-sm text-right">
                    <div className="font-medium">{formatCurrency(p.price_base)}<span className="text-xs text-slate-400">/{p.base_unit}</span></div>
                    <div className="text-xs text-slate-500">{formatCurrency(p.price_sec)}/{p.sec_unit}</div>
                  </td>
                  <td className="p-4 flex justify-center gap-2">
                    <button onClick={() => { setEditingProduct(p); setIsFormOpen(true); }} className="text-blue-600 bg-blue-50 hover:bg-blue-100 p-2 rounded-lg"><Edit2 size={18}/></button>
                    <button onClick={() => onDeleteProduct(p.id)} className="text-red-600 bg-red-50 hover:bg-red-100 p-2 rounded-lg"><Trash2 size={18}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl overflow-y-auto max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setIsFormOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200"><X size={20}/></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pb-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Product Name</label>
                <input name="name" defaultValue={editingProduct?.name} placeholder="e.g. Basmati Rice" className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">SKU Code</label>
                    <input name="sku" defaultValue={editingProduct?.sku} placeholder="RICE-001" className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" required />
                 </div>
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Category</label>
                    <select name="categoryId" defaultValue={editingProduct?.category || ""} className="w-full p-3 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none" required>
                      <option value="" disabled>Select...</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                 </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Initial Stock</label>
                <input type="number" name="stock" defaultValue={editingProduct?.stock} placeholder="0" className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                     <label className="text-xs font-bold text-blue-600 uppercase mb-1 block">Base Unit (Small)</label>
                     <input name="baseUnit" defaultValue={editingProduct?.base_unit} placeholder="e.g. pcs" className="w-full p-2 border border-blue-200 rounded-lg mb-2" required />
                     <input type="number" step="0.01" name="priceBase" defaultValue={editingProduct?.price_base} placeholder="Price (₹)" className="w-full p-2 border border-blue-200 rounded-lg" required />
                  </div>
                  <div>
                     <label className="text-xs font-bold text-green-600 uppercase mb-1 block">Sec Unit (Large)</label>
                     <input name="secUnit" defaultValue={editingProduct?.sec_unit} placeholder="e.g. case" className="w-full p-2 border border-green-200 rounded-lg mb-2" required />
                     <input type="number" step="0.01" name="priceSec" defaultValue={editingProduct?.price_sec} placeholder="Price (₹)" className="w-full p-2 border border-green-200 rounded-lg" required />
                  </div>
                </div>
              </div>

              <button type="submit" className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 active:scale-95 transition mt-4">
                Save Product
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}