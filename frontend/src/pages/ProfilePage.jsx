import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, Edit2, Check, X, Store, Package } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const { user, business, setBusiness, setUser } = useAuth();
  const { addToast } = useToast();

  const [form, setForm] = useState({
    owner_name: '',
    name: '',
    business_type: '',
    location: '',
    target_audience: '',
    brand_tone: 'Warm & Friendly',
  });
  const [saving, setSaving] = useState(false);

  const [newProduct, setNewProduct] = useState({ name: '', price: '', description: '' });
  const [addingProduct, setAddingProduct] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({ name: '', price: '', description: '' });

  useEffect(() => {
    if (business && user) {
      setForm({
        owner_name: user.owner_name || '',
        name: business.name || '',
        business_type: business.business_type || 'Café & Bakery',
        location: business.location || '',
        target_audience: business.target_audience || '',
        brand_tone: business.brand_tone || 'Warm & Friendly',
      });
    }
  }, [business, user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/business/profile', form);
      setUser(res.user);
      setBusiness(res.business);
      addToast('Business profile saved! AI will use these details.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name.trim()) return;
    setAddingProduct(true);
    try {
      const res = await api.post('/business/products', {
        name: newProduct.name,
        price: parseFloat(newProduct.price || 0),
        description: newProduct.description,
      });
      setBusiness(res.business);
      setNewProduct({ name: '', price: '', description: '' });
      addToast('Product added to catalog');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setAddingProduct(false);
    }
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setEditDraft({ name: p.name, price: String(p.price), description: p.description });
  };

  const saveEdit = async (id) => {
    try {
      const res = await api.put(`/business/products/${id}`, {
        name: editDraft.name,
        price: parseFloat(editDraft.price || 0),
        description: editDraft.description,
      });
      setBusiness(res.business);
      setEditingId(null);
      addToast('Product updated');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const deleteProduct = async (id) => {
    try {
      const res = await api.del(`/business/products/${id}`);
      setBusiness(res.business);
      addToast('Product removed');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Business Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4 h-fit"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Business Profile</h2>
            <p className="text-xs text-slate-500">Powers every AI post, campaign & offer</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Owner Name</label>
          <input
            type="text"
            value={form.owner_name}
            onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Business Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Business Type</label>
            <select
              value={form.business_type}
              onChange={(e) => setForm({ ...form, business_type: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option>Café & Bakery</option>
              <option>Retail Shop</option>
              <option>Home Business</option>
              <option>Salon & Wellness</option>
              <option>Boutique Store</option>
              <option>Cloud Kitchen</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Brand Tone</label>
            <select
              value={form.brand_tone}
              onChange={(e) => setForm({ ...form, brand_tone: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option>Warm & Friendly</option>
              <option>Witty & Playful</option>
              <option>Premium & Minimal</option>
              <option>Bold & Energetic</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Location / Neighborhood</label>
          <input
            type="text"
            required
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="e.g., Indiranagar, Bengaluru"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Target Audience</label>
          <textarea
            rows={3}
            value={form.target_audience}
            onChange={(e) => setForm({ ...form, target_audience: e.target.value })}
            placeholder="e.g., College students, office workers, weekend families"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white py-2.5 text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Business Profile'}
        </button>
      </form>

      {/* Products / Services Manager */}
      <div className="lg:col-span-3 space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 mb-4">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Products & Services</h2>
              <p className="text-xs text-slate-500">Add items you want to promote in campaigns & captions</p>
            </div>
          </div>

          {/* Add Product Form */}
          <form onSubmit={handleAddProduct} className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                placeholder="e.g., Matcha Latte"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Price (₹) *</label>
              <input
                type="number"
                required
                min="0"
                step="1"
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                placeholder="220"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Short Description</label>
              <input
                type="text"
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                placeholder="Fresh ceremonial matcha"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2 flex items-end">
              <button
                type="submit"
                disabled={addingProduct}
                className="w-full inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 text-white py-2 px-3 text-sm font-semibold hover:bg-emerald-700 transition disabled:opacity-60"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
          </form>

          {/* Product List */}
          <div className="space-y-3">
            {(business?.products || []).length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-6">
                No products added yet. Add your first product above!
              </p>
            ) : (
              business.products.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  {editingId === p.id ? (
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        className="sm:col-span-4 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                        value={editDraft.name}
                        onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                      />
                      <input
                        type="number"
                        className="sm:col-span-2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                        value={editDraft.price}
                        onChange={(e) => setEditDraft({ ...editDraft, price: e.target.value })}
                      />
                      <input
                        className="sm:col-span-4 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                        value={editDraft.description}
                        onChange={(e) => setEditDraft({ ...editDraft, description: e.target.value })}
                      />
                      <div className="sm:col-span-2 flex items-center gap-1 justify-end">
                        <button
                          onClick={() => saveEdit(p.id)}
                          className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">{p.name}</span>
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            ₹{p.price}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {p.description || 'No description provided'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => startEdit(p)}
                          className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition"
                          title="Edit product"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteProduct(p.id)}
                          className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
