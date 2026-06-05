import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import {
  Package, TrendingUp, TrendingDown, AlertTriangle,
  ArrowDownCircle, ArrowUpCircle
} from 'lucide-react';

function StatCard({ title, value, sub, icon: Icon, color }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold text-stone-800 font-mono">{value}</p>
        {sub && <p className="text-xs text-stone-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stockout/report/daily')
      .then(r => setReport(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalItems    = report.length;
  const totalReceived = report.reduce((s, r) => s + (r.TotalReceived || 0), 0);
  const totalIssued   = report.reduce((s, r) => s + (r.TotalIssued   || 0), 0);
  const lowStock      = report.filter(r => r.RemainingQty <= 10).length;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-stone-800">
          Good morning, {user?.username} 👋
        </h1>
        <p className="text-stone-500 text-sm mt-1">Here's what's happening in your store today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Items"    value={totalItems}    icon={Package}      color="bg-brand-600" />
        <StatCard title="Total Received" value={totalReceived} icon={TrendingUp}   color="bg-emerald-600" />
        <StatCard title="Total Issued"   value={totalIssued}   icon={TrendingDown} color="bg-blue-600" />
        <StatCard title="Low Stock"      value={lowStock}      icon={AlertTriangle} color="bg-amber-500" sub="≤ 10 units remaining" />
      </div>

      {/* Stock summary table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-stone-800">Stock Overview</h2>
          <span className="text-xs text-stone-400">{totalItems} items</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32 text-stone-400">Loading…</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100">
                  <th className="text-left py-2 px-3 text-xs font-semibold text-stone-400 uppercase tracking-wider">Item</th>
                  <th className="text-right py-2 px-3 text-xs font-semibold text-stone-400 uppercase tracking-wider">Received</th>
                  <th className="text-right py-2 px-3 text-xs font-semibold text-stone-400 uppercase tracking-wider">Issued</th>
                  <th className="text-right py-2 px-3 text-xs font-semibold text-stone-400 uppercase tracking-wider">Remaining</th>
                  <th className="text-center py-2 px-3 text-xs font-semibold text-stone-400 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {report.map((row, i) => {
                  const pct = row.TotalReceived > 0 ? (row.RemainingQty / row.TotalReceived) * 100 : 0;
                  const status = pct > 30 ? 'OK' : pct > 10 ? 'Low' : 'Critical';
                  const badge  = pct > 30 ? 'badge-green' : pct > 10 ? 'badge-amber' : 'badge-red';
                  return (
                    <tr key={i} className="border-b border-stone-50 hover:bg-stone-50 transition-colors">
                      <td className="py-3 px-3 font-medium text-stone-700">{row.ItemName}</td>
                      <td className="py-3 px-3 text-right font-mono text-emerald-700">{row.TotalReceived}</td>
                      <td className="py-3 px-3 text-right font-mono text-blue-700">{row.TotalIssued}</td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-stone-800">{row.RemainingQty}</td>
                      <td className="py-3 px-3 text-center">
                        <span className={badge}>{status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
