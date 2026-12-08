import React, { useState, useEffect } from 'react';
import { Trash2, Edit2, Check, X } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

import ErrorState from '../components/ErrorState';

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
      addToast('Shop profile saved.');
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
      addToast('Item added to menu.');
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
      addToast('Item updated.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const deleteProduct = async (id) => {
    try {
      const res = await api.del(`/business/products/${id}`);
      setBusiness(res.business);
      addToast('Item removed.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  if (!business) {
    return (
      <ErrorState
        title="Business Profile unavailable"
        message="Click Try Demo or sign in to view and edit your Business Profile and Product / Service Input."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-rule">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
          Business <span className="marker-hl">Profile</span>
        </h1>
        <p className="text-sm text-muted mt-1">
          Every caption, 7-day plan, and offer draws directly from your neighborhood and menu.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSaveProfile} className="lg:col-span-5 card-surface p-6 space-y-4 h-fit">
          <h2 className="text-sm font-bold uppercase tracking-wider text-ink pb-2.5 border-b border-rule">
            Shop Details
          </h2>

          <div>
            <label htmlFor="prof-owner" className="label-caps mb-1">Owner Name</label>
            <input
              id="prof-owner"
              type="text"
              value={form.owner_name}
              onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="prof-name" className="label-caps mb-1">Business Name</label>
            <input
              id="prof-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="prof-type" className="label-caps mb-1">Shop Type</label>
              <select
                id="prof-type"
                value={form.business_type}
                onChange={(e) => setForm({ ...form, business_type: e.target.value })}
                className="input-field"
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
              <label htmlFor="prof-tone" className="label-caps mb-1">Brand Tone</label>
              <select
                id="prof-tone"
                value={form.brand_tone}
                onChange={(e) => setForm({ ...form, brand_tone: e.target.value })}
                className="input-field"
              >
                <option>Warm & Friendly</option>
                <option>Witty & Playful</option>
                <option>Premium & Minimal</option>
                <option>Bold & Energetic</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="prof-loc" className="label-caps mb-1">Street / Area / City</label>
            <input
              id="prof-loc"
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="12th Main, Indiranagar, Bengaluru"
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="prof-aud" className="label-caps mb-1">Who Usually Buys From You</label>
            <textarea
              id="prof-aud"
              rows={3}
              value={form.target_audience}
              onChange={(e) => setForm({ ...form, target_audience: e.target.value })}
              placeholder="Students near campus, weekday remote workers, local families"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? 'Saving...' : 'Save Shop Profile'}
          </button>
        </form>

        <div className="lg:col-span-7 card-surface overflow-hidden h-fit">
          <div className="px-6 py-4 border-b border-rule bg-ledger/60">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink">
              Product / Service Input ({business?.products?.length || 0})
            </h2>
          </div>

          <form
            onSubmit={handleAddProduct}
            className="p-4 border-b border-rule bg-paper/60 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
          >
            <div className="sm:col-span-4">
              <label htmlFor="prod-new-name" className="label-caps mb-1">Item Name *</label>
              <input
                id="prod-new-name"
                type="text"
                required
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                placeholder="Iced Matcha"
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="prod-new-price" className="label-caps mb-1">Price (₹) *</label>
              <input
                id="prod-new-price"
                type="number"
                required
                min="0"
                step="1"
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                placeholder="215"
                className="input-field"
              />
            </div>
            <div className="sm:col-span-4">
              <label htmlFor="prod-new-desc" className="label-caps mb-1">Short Note</label>
              <input
                id="prod-new-desc"
                type="text"
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                placeholder="Whisked with oat milk"
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={addingProduct} className="btn-primary w-full py-2">
                Add
              </button>
            </div>
          </form>

          {(business?.products || []).length === 0 ? (
            <p className="text-sm text-muted text-center py-8">
              No items listed yet. Add your top product or service above.
            </p>
          ) : (
            <div className="divide-y divide-rule">
              {business.products.map((p) => (
                <div key={p.id} className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {editingId === p.id ? (
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        aria-label="Edit item name"
                        className="sm:col-span-4 input-field py-1.5"
                        value={editDraft.name}
                        onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                      />
                      <input
                        aria-label="Edit item price"
                        type="number"
                        className="sm:col-span-2 input-field py-1.5"
                        value={editDraft.price}
                        onChange={(e) => setEditDraft({ ...editDraft, price: e.target.value })}
                      />
                      <input
                        aria-label="Edit item description"
                        className="sm:col-span-4 input-field py-1.5"
                        value={editDraft.description}
                        onChange={(e) => setEditDraft({ ...editDraft, description: e.target.value })}
                      />
                      <div className="sm:col-span-2 flex items-center gap-1 justify-end">
                        <button
                          type="button"
                          onClick={() => saveEdit(p.id)}
                          aria-label={`Save ${p.name}`}
                          className="p-1.5 rounded-[4px] border border-forest text-forest hover:bg-forest-soft"
                        >
                          <Check className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label={`Cancel editing ${p.name}`}
                          className="p-1.5 rounded-[4px] border border-rule text-muted hover:text-ink"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-semibold text-ink text-sm">{p.name}</span>
                          <span className="font-mono text-xs font-semibold text-forest">
                            ₹{p.price}
                          </span>
                        </div>
                        <p className="text-xs text-muted mt-0.5">
                          {p.description || 'No description'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          aria-label={`Edit ${p.name}`}
                          className="p-1.5 rounded-[4px] text-muted hover:text-ink hover:bg-ledger"
                          title="Edit item"
                        >
                          <Edit2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="p-1.5 rounded-[4px] text-muted hover:text-[#991B1B] hover:bg-[#FEF2F2]"
                          title="Delete item"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
