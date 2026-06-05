import React, { useEffect, useState, useCallback } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import { Plus, Search, Pencil, Trash2, ArrowDownCircle } from 'lucide-react';

const ITEMS = ['Steel Bars','Wheelbarrows','Ceramic Tiles','Cement','Painting Brush','Color Paint','Masonry Nails','Iron Sheets'];
const EMPTY = { ItemName: '', Description: '', QuantityIn: '', SupplierName: '', StockInDate: new Date().toISOString().slice(0,10) };

export default function StockInPage() {
  const [records, setRecords]   = useState([]);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(1);
  const [search, setSearch]     = useState('');
  const [loading, setLoading]   = useState(false);
  const [modal, setModal]       = useState(false);
  const [editing, setEditing]   = useState(null); // null = create
  const [form, setForm]         = useState(EMPTY);
  const [saving, setSaving]     = useState(false);
  const [confirmDel, setConfirmDel] = useState(null);

  const LIMIT = 10;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get('/stockin', { params: { search, page, limit: LIMIT } });
      setRecords(r.data.data);
      setTotal(r.data.total);
    } catch { toast.error('Failed to load stock-in records'); }
    finally { setLoading(false); }
  }, [search, page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit   = r => { setEditing(r); setForm({ ItemName: r.ItemName, Description: r.Description || '', QuantityIn: r.QuantityIn, SupplierName: r.SupplierName, StockInDate: r.StockInDate }); setModal(true); };

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/stockin/${editing.StockInID}`, form);
        toast.success('Record updated');
      } else {
        await api.post('/stockin', form);
        toast.success('Stock-in recorded');
      }
      setModal(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
    finally { setSaving(false); }
  };

  const handleDelete = async id => {
    try {
      await api.delete(`/stockin/${id}`);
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
            <ArrowDownCircle className="text-brand-600" size={24} /> Stock In
          </h1>
          <p className="text-stone-500 text-sm">Record items received into the store</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={16} /> Add Record
        </button>
      </div>

      {/* Search */}
      <div className="card py-3">
        <div className="relative max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            className="input pl-9"
            placeholder="Search item, supplier…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-100">
              <tr>
                {['#','Item Name','Qty In','Total Qty','Supplier','Date','Recorded By','Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-stone-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center py-12 text-stone-400">Loading…</td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-stone-400">No records found</td></tr>
              ) : records.map((r, i) => (
                <tr key={r.StockInID} className="border-b border-stone-50 hover:bg-stone-50 transition-colors">
                  <td className="px-4 py-3 text-stone-400 font-mono text-xs">{(page-1)*LIMIT + i + 1}</td>
                  <td className="px-4 py-3 font-medium text-stone-800">{r.ItemName}</td>
                  <td className="px-4 py-3 font-mono text-emerald-700 font-semibold">{r.QuantityIn}</td>
                  <td className="px-4 py-3 font-mono text-stone-600">{r.TotalQuantityIn}</td>
                  <td className="px-4 py-3 text-stone-600">{r.SupplierName}</td>
                  <td className="px-4 py-3 text-stone-500">{r.StockInDate}</td>
                  <td className="px-4 py-3 text-stone-500">{r.recordedBy?.User_Name || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg hover:bg-brand-50 text-brand-600 transition-colors"><Pencil size={14} /></button>
                      <button onClick={() => setConfirmDel(r)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-stone-100">
            <span className="text-xs text-stone-400">{total} records</span>
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${p === page ? 'bg-brand-600 text-white' : 'hover:bg-stone-100 text-stone-600'}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit modal */}
      <Modal title={editing ? 'Edit Stock-In Record' : 'New Stock-In Record'} open={modal} onClose={() => setModal(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Item Name *</label>
            <select className="input" value={form.ItemName} onChange={e => setForm(f => ({ ...f, ItemName: e.target.value }))} required>
              <option value="">Select item…</option>
              {ITEMS.map(it => <option key={it} value={it}>{it}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={form.Description} onChange={e => setForm(f => ({ ...f, Description: e.target.value }))} placeholder="Optional description…" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Quantity In *</label>
              <input type="number" min={1} className="input" value={form.QuantityIn} onChange={e => setForm(f => ({ ...f, QuantityIn: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Date *</label>
              <input type="date" className="input" value={form.StockInDate} onChange={e => setForm(f => ({ ...f, StockInDate: e.target.value }))} required />
            </div>
          </div>
          <div>
            <label className="label">Supplier Name *</label>
            <input type="text" className="input" value={form.SupplierName} onChange={e => setForm(f => ({ ...f, SupplierName: e.target.value }))} required placeholder="e.g. Rwanda Steel Ltd" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving…' : editing ? 'Update' : 'Save Record'}</button>
          </div>
        </form>
      </Modal>

      {/* Confirm delete */}
      <Modal title="Confirm Delete" open={!!confirmDel} onClose={() => setConfirmDel(null)}>
        <p className="text-stone-600 mb-4">Delete <strong>{confirmDel?.ItemName}</strong>? This cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={() => setConfirmDel(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={() => handleDelete(confirmDel.StockInID)} className="btn-danger flex-1 justify-center">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
