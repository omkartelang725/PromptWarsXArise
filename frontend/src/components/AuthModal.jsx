import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthModal() {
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

  useEffect(() => {
    if (!authModalOpen) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setAuthModalOpen(false);
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [authModalOpen, setAuthModalOpen]);

  if (!authModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        addToast('Signed in.');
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
        addToast(`Account created for ${businessName}.`);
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
      addToast('Loaded Demo Café workspace.');
      setAuthModalOpen(false);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <button
        type="button"
        aria-label="Close modal backdrop"
        tabIndex={-1}
        onClick={() => setAuthModalOpen(false)}
        className="fixed inset-0 w-full h-full cursor-default"
      />
      <div className="bg-ivory rounded-[6px] border border-ink shadow-hard max-w-md w-full p-6 relative z-10 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-4 right-4 text-muted hover:text-ink"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-4 pb-3 border-b border-rule">
          <h2 id="auth-modal-title" className="font-display text-xl font-bold text-ink">
            MarketMate <span className="marker-hl">AI</span>
          </h2>
          <p className="text-xs text-muted mt-0.5">Sign in or register your shop</p>
        </div>

        <div className="mb-4 rounded-[6px] border border-turmeric bg-turmeric-soft p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink">
              Demo Credentials
            </span>
            <span className="font-mono text-xs text-ink font-semibold">
              demo@marketmate.ai / demo123
            </span>
          </div>
          <button
            type="button"
            onClick={handleDemo}
            disabled={busy}
            className="w-full rounded-[4px] border border-ink bg-ivory px-3 py-2 text-xs font-semibold text-ink hover:bg-ledger transition text-left"
          >
            Try Demo Café (Indiranagar, Bengaluru) →
          </button>
        </div>

        <div className="grid grid-cols-2 border border-rule rounded-[4px] bg-ledger p-0.5 mb-4" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => setMode('login')}
            className={`py-1.5 rounded-[3px] text-xs font-semibold transition ${
              mode === 'login' ? 'bg-ivory text-ink border border-rule' : 'text-muted'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => setMode('register')}
            className={`py-1.5 rounded-[3px] text-xs font-semibold transition ${
              mode === 'register' ? 'bg-ivory text-ink border border-rule' : 'text-muted'
            }`}
          >
            Register Shop
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <>
              <div>
                <label htmlFor="auth-owner" className="label-caps mb-1">Owner Name</label>
                <input
                  id="auth-owner"
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Priya Nair"
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="auth-biz" className="label-caps mb-1">Shop / Business Name *</label>
                <input
                  id="auth-biz"
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Priya's Home Bakery"
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="auth-type" className="label-caps mb-1">Category</label>
                  <select
                    id="auth-type"
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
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
                  <label htmlFor="auth-loc" className="label-caps mb-1">Area / City</label>
                  <input
                    id="auth-loc"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Kothrud, Pune"
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="auth-starter" className="label-caps mb-1">First Product (optional)</label>
                <input
                  id="auth-starter"
                  type="text"
                  value={starterProduct}
                  onChange={(e) => setStarterProduct(e.target.value)}
                  placeholder="Eggless Mango Cake"
                  className="input-field"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="label-caps mb-1">Email *</label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={mode === 'login' ? 'demo@marketmate.ai' : 'owner@shop.in'}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="auth-password" className="label-caps mb-1">Password *</label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'login' ? 'demo123' : 'Min 6 characters'}
              className="input-field"
            />
          </div>

          <button type="submit" disabled={busy} className="btn-primary w-full mt-2">
            {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Shop Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
