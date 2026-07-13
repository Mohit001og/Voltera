/**
 * Wallet & Payments — Voltera
 * Route: /wallet
 * Stitch source: "Wallet & Payments — Voltera" (e732d565724043ab9535a729f6a649cb)
 */

import * as React from 'react';
import {
  Wallet as WalletIcon, Plus, ArrowUpRight, ArrowDownLeft,
  CreditCard, Zap, ChevronRight, IndianRupee, TrendingUp,
} from 'lucide-react';

type TxType = 'credit' | 'debit';
interface Transaction {
  id: string;
  type: TxType;
  label: string;
  sub: string;
  amount: number;
  date: string;
}

const TXNS: Transaction[] = [
  { id: 't1', type: 'debit',  label: 'Charging Session',    sub: 'Tata Power, Mantri Square', amount: 287.50, date: 'Today, 2:15 PM' },
  { id: 't2', type: 'credit', label: 'Wallet Top-up',       sub: 'UPI — HDFC Bank',            amount: 500.00, date: 'Today, 10:00 AM' },
  { id: 't3', type: 'debit',  label: 'Community Slot',      sub: 'Prestige Shantiniketan',     amount: 45.00,  date: 'Yesterday, 8:00 PM' },
  { id: 't4', type: 'debit',  label: 'Charging Session',    sub: 'Ather Grid, Koramangala',    amount: 124.00, date: 'Yesterday, 4:30 PM' },
  { id: 't5', type: 'credit', label: 'Cashback Reward',     sub: 'Voltera Premium Benefit',    amount: 25.00,  date: '11 Jul, 2026' },
  { id: 't6', type: 'debit',  label: 'Charging Session',    sub: 'ChargeZone, Whitefield',     amount: 198.50, date: '10 Jul, 2026' },
  { id: 't7', type: 'credit', label: 'Wallet Top-up',       sub: 'UPI — SBI Bank',             amount: 1000.0, date: '9 Jul, 2026' },
  { id: 't8', type: 'debit',  label: 'Trip Reservation Fee',sub: 'Bengaluru → Mysuru',         amount: 15.00,  date: '8 Jul, 2026' },
];

const paymentMethods = [
  { id: 'pm1', label: 'HDFC Bank', sub: 'UPI · ••••4532', icon: '🏦', active: true },
  { id: 'pm2', label: 'Visa Card', sub: '•••• •••• •••• 7821', icon: '💳', active: false },
];

export default function Wallet() {
  const [topUpOpen, setTopUpOpen] = React.useState(false);
  const [amount, setAmount] = React.useState('');

  const balance = 1240.50;
  const monthlySpend = TXNS.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0);
  const monthlyCredit = TXNS.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <p className="ev-label-caps text-[11px] mb-1" style={{ color: 'var(--ev-primary)' }}>Finances</p>
        <h1 className="font-inter font-bold text-3xl" style={{ letterSpacing: '-0.02em', color: 'var(--ev-text)' }}>
          Wallet & Payments
        </h1>
      </div>

      {/* Balance card */}
      <div
        className="rounded-2xl p-7 flex flex-col gap-5 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(0,240,255,0.15) 0%, rgba(195,244,0,0.08) 100%)',
          border: '1px solid rgba(0,240,255,0.25)',
          boxShadow: '0 0 60px rgba(0,240,255,0.08)',
        }}
      >
        {/* ambient orb */}
        <div
          className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(0,240,255,0.20), transparent 70%)' }}
        />
        <div className="flex items-start justify-between">
          <div>
            <p className="ev-label-caps text-[11px]" style={{ color: 'var(--ev-primary)', opacity: 0.8 }}>Available Balance</p>
            <p className="font-inter font-bold mt-1.5" style={{ fontSize: 40, letterSpacing: '-0.04em', color: 'var(--ev-text)' }}>
              ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl"
            style={{ background: 'rgba(0,240,255,0.15)', border: '1px solid rgba(0,240,255,0.30)' }}
          >
            <WalletIcon className="h-6 w-6" style={{ color: 'var(--ev-primary)' }} />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setTopUpOpen(true)}
            className="ev-btn-primary flex items-center gap-2 px-5 py-2.5 text-sm flex-1 justify-center"
          >
            <Plus className="h-4 w-4" /> Add Money
          </button>
          <button className="ev-btn-ghost flex items-center gap-2 px-5 py-2.5 text-sm flex-1 justify-center">
            <IndianRupee className="h-4 w-4" /> Transfer
          </button>
        </div>
      </div>

      {/* Quick top-up inline */}
      {topUpOpen && (
        <div className="ev-glass p-5 space-y-4" style={{ borderColor: 'rgba(0,240,255,0.20)' }}>
          <p className="font-inter font-semibold" style={{ color: 'var(--ev-text)' }}>Quick Top-up</p>
          <div className="flex gap-2 flex-wrap">
            {['100', '250', '500', '1000'].map(v => (
              <button
                key={v}
                onClick={() => setAmount(v)}
                className="px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                style={{
                  background: amount === v ? 'rgba(0,240,255,0.15)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${amount === v ? 'rgba(0,240,255,0.35)' : 'rgba(255,255,255,0.10)'}`,
                  color: amount === v ? 'var(--ev-primary)' : 'var(--ev-text)',
                }}
              >
                ₹{v}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <input
              type="number"
              placeholder="Custom amount"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="flex-1 rounded-lg px-4 py-2.5 text-sm outline-none"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.10)',
                color: 'var(--ev-text)',
              }}
            />
            <button
              className="ev-btn-primary px-5 py-2.5 text-sm"
              onClick={() => setTopUpOpen(false)}
            >
              Pay via UPI
            </button>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: TrendingUp,     label: 'This Month Spent',  value: `₹${monthlySpend.toFixed(0)}`,  color: 'var(--ev-error)' },
          { icon: ArrowDownLeft,  label: 'Credits Received',  value: `₹${monthlyCredit.toFixed(0)}`, color: 'var(--ev-lime)' },
          { icon: Zap,            label: 'Sessions (July)',   value: '12',                            color: 'var(--ev-primary)' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="ev-glass p-4">
            <Icon className="h-4 w-4 mb-2" style={{ color }} />
            <p className="ev-data-mono text-xl font-bold" style={{ color }}>{value}</p>
            <p className="ev-label-caps text-[10px] mt-1" style={{ color: 'var(--ev-text-muted)' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Payment methods */}
      <div className="ev-glass overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="ev-label-caps text-[11px]" style={{ color: 'var(--ev-text-muted)' }}>Payment Methods</p>
          <button className="flex items-center gap-1 text-xs font-semibold" style={{ color: 'var(--ev-primary)' }}>
            <Plus className="h-3 w-3" /> Add
          </button>
        </div>
        {paymentMethods.map((pm, idx) => (
          <div
            key={pm.id}
            className="flex items-center gap-4 px-5 py-4"
            style={{ borderBottom: idx < paymentMethods.length - 1 ? '1px solid rgba(255,255,255,0.05)' : undefined }}
          >
            <span className="text-xl">{pm.icon}</span>
            <div className="flex-1">
              <p className="text-sm font-semibold" style={{ color: 'var(--ev-text)' }}>{pm.label}</p>
              <p className="text-xs" style={{ color: 'var(--ev-text-muted)' }}>{pm.sub}</p>
            </div>
            {pm.active && (
              <span className="ev-label-caps text-[10px] px-2 py-0.5 rounded-full" style={{ background: 'rgba(195,244,0,0.12)', color: 'var(--ev-lime)' }}>
                Default
              </span>
            )}
            <ChevronRight className="h-4 w-4" style={{ color: 'var(--ev-text-muted)' }} />
          </div>
        ))}
      </div>

      {/* Transactions */}
      <div className="ev-glass overflow-hidden">
        <div className="px-5 py-3.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="ev-label-caps text-[11px]" style={{ color: 'var(--ev-text-muted)' }}>Recent Transactions</p>
        </div>
        {TXNS.map((tx, idx) => (
          <div
            key={tx.id}
            className="flex items-center gap-4 px-5 py-4"
            style={{ borderBottom: idx < TXNS.length - 1 ? '1px solid rgba(255,255,255,0.04)' : undefined }}
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl flex-shrink-0"
              style={{
                background: tx.type === 'credit' ? 'rgba(195,244,0,0.10)' : 'rgba(255,255,255,0.05)',
              }}
            >
              {tx.type === 'credit'
                ? <ArrowDownLeft className="h-4 w-4" style={{ color: 'var(--ev-lime)' }} />
                : <ArrowUpRight className="h-4 w-4" style={{ color: 'var(--ev-text-muted)' }} />
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: 'var(--ev-text)' }}>{tx.label}</p>
              <p className="text-xs truncate" style={{ color: 'var(--ev-text-muted)' }}>{tx.sub}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <p
                className="ev-data-mono text-sm font-bold"
                style={{ color: tx.type === 'credit' ? 'var(--ev-lime)' : 'var(--ev-text)' }}
              >
                {tx.type === 'credit' ? '+' : '−'}₹{tx.amount.toFixed(2)}
              </p>
              <p className="ev-label-caps text-[9px]" style={{ color: 'var(--ev-outline)' }}>{tx.date}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
