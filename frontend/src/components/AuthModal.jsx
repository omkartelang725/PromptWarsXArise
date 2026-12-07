import React, { useState } from 'react';
import { X, Sparkles, Coffee, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthModal({ forceOpen = false }) {
  const { authModalOpen, setAuthModalOpen, login, register, loginDemo } = useAuth();
  const { addToast } = useToast();
  const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('Café & Bakery');
  const [location, setLocation] = useState('Bengaluru');
  const [starterProduct, setStarterProduct] = useState('');

  if (!authModalOpen && !forceOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        addToast('Welcome back to MarketMate AI!');
      } else {
        await register({
          email,
          password,
          owner_name: ownerName || 'Owner',
          business_name: businessName,
          business_type: businessType,
          location,
          starter_product: starterProduct,
        });
        addToast(`Business "${businessName}" created!`);
      }
      setAuthModalOpen(false);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDemo = async () => {
    setBusy(true);
    try {
      await loginDemo();
      addToast('Signed in as Demo Café');
      setAuthModalOpen(false);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative border border-slate-200 max-h-[90vh] overflow-y-auto">
        {!forceOpen && (
          <button
            onClick={() => setAuthModalOpen(false)}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">MarketMate AI</h2>
            <p className="text-xs text-slate-500">Smart Marketing Assistant for Small Businesses</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDemo}
          disabled={busy}
          className="w-full mb-4 flex items-center justify-center gap-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 px-4 py-2.5 text-sm font-semibold hover:bg-amber-100 transition"
        >
          <Coffee className="w-4 h-4 text-amber-700" />
          1-Click Load Seeded "Demo Café" Account
        </button>

        <div className="flex rounded-xl bg-slate-100 p-1 mb-4">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-1.5 rounded-lg text-sm font-semibold transition flex items-center justify-center gap-1.5 ${
              mode === 'login' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-600'
            }`}
          >
            <LogIn className="w-4 h-4" /> Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-1.5 rounded-lg text-sm font-semibold transition flex items-center justify-center gap-1.5 ${
              mode === 'register' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-600'
            }`}
          >
            <UserPlus className="w-4 h-4" /> Register Business
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Owner Name</label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g., Priya Nair"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Business Name *</label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g., Priya's Home Bakery"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Business Type</label>
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City / Area"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Top Product / Service (optional)</label>
                <input
                  type="text"
                  value={starterProduct}
                  onChange={(e) => setStarterProduct(e.target.value)}
                  placeholder="e.g., Custom Birthday Cupcakes"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={mode === 'login' ? 'demo@marketmate.ai' : 'owner@myshop.in'}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'login' ? 'demo123' : 'Create password'}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-indigo-600 text-white py-2.5 text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
          >
            {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Business Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
