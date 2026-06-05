import React, { useEffect, useState, useCallback } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import { Plus, Search, Pencil, Trash2, ArrowUpCircle } from 'lucide-react';

const EMPTY_FORM = { StockInID: '', QuantityOut: '', StockOutDate: new Date().toISOString().slice(0,10) };

export default function StockOutPage() {
  const [records, setRecords]   = useState([]);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(1);
  const [search, setSearch]     = useState('');
  const [loading, setLoading]   = useState(false);
  const [items, setItems]       = useState([]);
  const [modal, setModal]       = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [saving, setSaving]     = useState(false);
  const [confirmDel, setConfirmDel] = useState(null);
  const LIMIT = 10;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get('/stockout', { params: { search, page, limit: LIMIT } });
      setRecords(r.data.data);
      setTotal(r.data.total);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  }, [search, page]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => {
    api.get('/stockin/items/list').then(r => setItems(r.data.data || [])).catch(() => {});
  }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit   = r => {
    setEditing(r);
    setForm({ StockInID: r.StockInID, QuantityOut: r.QuantityOut, StockOutDate: r.StockOutDate });
    setModal(true);
  };

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/stockout/${editing.StockOutID}`, form);
        toast.success('Updated');
      } else {
        await api.post('/stockout', form);
        toast.success('Stock-out recorded');
      }
      setModal(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async id => {
    try {
      await api.delete(`/stockout/${id}`);
      toast.success('Deleted');
      setConfirmDel(null);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-stone-800 flex items-center gap-2">
            <ArrowUpCircle className="text-blue-600" size={24} /> Stock Out
          </h1>
          <p className="text-stone-500 text-sm">Record items issued out of the store</p>
        </div>
        <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Issue Item</button>
      </div>

      <div className="card py-3">
        <div className="relative max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input className="input pl-9" placeholder="Search item…" value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-100">
              <tr>
                {['#','Item','Qty Out','Total Out','Date','Recorded By','Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-stone-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-12 text-stone-400">Loading…</td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-stone-400">No records found</td></tr>
              ) : records.map((r, i) => (
                <tr key={r.StockOutID} className="border-b border-stone-50 hover:bg-stone-50 transition-colors">
                  <td className="px-4 py-3 text-stone-400 font-mono text-xs">{(page-1)*LIMIT + i + 1}</td>
                  <td className="px-4 py-3 font-medium text-stone-800">{r.item?.ItemName || '—'}</td>
                  <td className="px-4 py-3 font-mono text-blue-700 font-semibold">{r.QuantityOut}</td>
                  <td className="px-4 py-3 font-mono text-stone-600">{r.TotalQuantityOut}</td>
                  <td className="px-4 py-3 text-stone-500">{r.StockOutDate}</td>
                  <td className="px-4 py-3 text-stone-500">{r.recordedBy?.User_Name || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg hover:bg-brand-50 text-brand-600"><Pencil size={14} /></button>
                      <button onClick={() => setConfirmDel(r)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-stone-100">
            <span className="text-xs text-stone-400">{total} records</span>
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i+1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${p === page ? 'bg-brand-600 text-white' : 'hover:bg-stone-100 text-stone-600'}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <Modal title={editing ? 'Edit Stock-Out' : 'Issue Stock Out'} open={modal} onClose={() => setModal(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Item *</label>
            <select className="input" value={form.StockInID} onChange={e => setForm(f => ({ ...f, StockInID: e.target.value }))} required disabled={!!editing}>
              <option value="">Select item…</option>
              {items.map(it => <option key={it.StockInID} value={it.StockInID}>{it.ItemName} (Total in: {it.TotalQuantityIn})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Quantity Out *</label>
              <input type="number" min={1} className="input" value={form.QuantityOut} onChange={e => setForm(f => ({ ...f, QuantityOut: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Date *</label>
              <input type="date" className="input" value={form.StockOutDate} onChange={e => setForm(f => ({ ...f, StockOutDate: e.target.value }))} required />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      </Modal>

      <Modal title="Confirm Delete" open={!!confirmDel} onClose={() => setConfirmDel(null)}>
        <p className="text-stone-600 mb-4">Delete this stock-out record?</p>
        <div className="flex gap-3">
          <button onClick={() => setConfirmDel(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={() => handleDelete(confirmDel.StockOutID)} className="btn-danger flex-1 justify-center">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
