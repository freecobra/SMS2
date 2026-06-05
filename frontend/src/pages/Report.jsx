import React, { useEffect, useState } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { FileBarChart, Printer, RefreshCw } from 'lucide-react';

export default function ReportPage() {
  const [report, setReport]   = useState([]);
  const [date, setDate]       = useState('');
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(null);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const r = await api.get('/stockout/report/daily', { params: date ? { date } : {} });
      setReport(r.data.data);
      setGenerated(new Date().toLocaleString());
    } catch { toast.error('Failed to load report'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReport(); }, []); // eslint-disable-line

  const totals = report.reduce((acc, r) => ({
    received: acc.received + (r.TotalReceived || 0),
    issued:   acc.issued   + (r.TotalIssued   || 0),
    remaining: acc.remaining + (r.RemainingQty || 0),
  }), { received: 0, issued: 0, remaining: 0 });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-stone-800 flex items-center gap-2">
            <FileBarChart className="text-violet-600" size={24} /> Daily Stock Report
          </h1>
          <p className="text-stone-500 text-sm">Comprehensive stock status per item</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="btn-secondary">
            <Printer size={16} /> Print
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card py-4 flex items-end gap-4 flex-wrap">
        <div>
          <label className="label">Filter by Date</label>
          <input type="date" className="input w-48" value={date} onChange={e => setDate(e.target.value)} />
        </div>
        <button onClick={fetchReport} className="btn-primary">
          <RefreshCw size={16} /> Generate Report
        </button>
        {date && <button onClick={() => { setDate(''); }} className="btn-secondary text-sm">Clear filter</button>}
      </div>

      {/* Report card */}
      <div className="card p-0 overflow-hidden print:shadow-none">
        {/* Report header */}
        <div className="px-6 py-4 bg-stone-900 text-white print:bg-white print:text-black print:border-b print:border-stone-300">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-display text-xl font-bold">DAB Enterprise LTD</h2>
              <p className="text-stone-300 text-sm print:text-stone-600">Store Management System – Stock Status Report</p>
              <p className="text-stone-400 text-xs mt-1 print:text-stone-500">
                {date ? `Date: ${date}` : 'Period: All Time'} &nbsp;·&nbsp; Generated: {generated}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-stone-400 print:text-stone-500">Kigali City, Rwanda</p>
            </div>
          </div>
        </div>

        {/* Summary badges */}
        <div className="grid grid-cols-3 divide-x divide-stone-100 border-b border-stone-100">
          {[
            { label: 'Total Received', value: totals.received, color: 'text-emerald-700' },
            { label: 'Total Issued',   value: totals.issued,   color: 'text-blue-700' },
            { label: 'Remaining',      value: totals.remaining, color: 'text-stone-800' },
          ].map(({ label, value, color }) => (
            <div key={label} className="px-6 py-3 text-center">
              <p className="text-xs text-stone-400 uppercase tracking-wider">{label}</p>
              <p className={`text-2xl font-mono font-bold ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-stone-400">Loading…</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-stone-50 border-b border-stone-100">
                <tr>
                  {['#','Item Name','Description','Total Received','Total Issued','Remaining Qty','Status'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-stone-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.map((row, i) => {
                  const pct    = row.TotalReceived > 0 ? (row.RemainingQty / row.TotalReceived) * 100 : 0;
                  const status = pct > 30 ? 'In Stock' : pct > 10 ? 'Low Stock' : 'Critical';
                  const badge  = pct > 30 ? 'badge-green' : pct > 10 ? 'badge-amber' : 'badge-red';
                  return (
                    <tr key={i} className="border-b border-stone-50 hover:bg-stone-50">
                      <td className="px-4 py-3 text-stone-400 font-mono text-xs">{i+1}</td>
                      <td className="px-4 py-3 font-semibold text-stone-800">{row.ItemName}</td>
                      <td className="px-4 py-3 text-stone-500 text-xs max-w-xs truncate">{row.Description || '—'}</td>
                      <td className="px-4 py-3 font-mono text-emerald-700 font-semibold">{row.TotalReceived}</td>
                      <td className="px-4 py-3 font-mono text-blue-700 font-semibold">{row.TotalIssued}</td>
                      <td className="px-4 py-3 font-mono font-bold text-stone-800">{row.RemainingQty}</td>
                      <td className="px-4 py-3"><span className={badge}>{status}</span></td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-stone-50 border-t-2 border-stone-200">
                <tr>
                  <td colSpan={3} className="px-4 py-3 font-bold text-stone-700 text-xs uppercase">TOTALS</td>
                  <td className="px-4 py-3 font-mono font-bold text-emerald-700">{totals.received}</td>
                  <td className="px-4 py-3 font-mono font-bold text-blue-700">{totals.issued}</td>
                  <td className="px-4 py-3 font-mono font-bold text-stone-800">{totals.remaining}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      </div>

      <style>{`
        @media print {
          body > *:not(#root) { display: none; }
          nav, header, button { display: none !important; }
          .card { box-shadow: none !important; border: 1px solid #e7e5e4 !important; }
        }
      `}</style>
    </div>
  );
}
