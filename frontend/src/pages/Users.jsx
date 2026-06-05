import React, { useEffect, useState } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import { Users, Plus, Trash2, Shield, User } from 'lucide-react';

export default function UsersPage() {
  const [users, setUsers]     = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ username: '', password: '', role: 'staff' });
  const [saving, setSaving]   = useState(false);
  const [confirmDel, setConfirmDel] = useState(null);

  const fetchUsers = () => api.get('/auth/users').then(r => setUsers(r.data.users)).catch(() => toast.error('Failed'));

  useEffect(() => { fetchUsers(); }, []);

  const handleCreate = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/auth/register', form);
      toast.success('User created');
      setModal(false);
      setForm({ username: '', password: '', role: 'staff' });
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async id => {
    try {
      await api.delete(`/auth/users/${id}`);
      toast.success('User deleted');
      setConfirmDel(null);
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-stone-800 flex items-center gap-2">
            <Users className="text-indigo-600" size={24} /> User Management
          </h1>
          <p className="text-stone-500 text-sm">Manage system access (Admin only)</p>
        </div>
        <button onClick={() => setModal(true)} className="btn-primary"><Plus size={16} /> Add User</button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {users.map(u => (
          <div key={u.UserID} className="card flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0 ${u.Role === 'admin' ? 'bg-indigo-600' : 'bg-stone-400'}`}>
              {u.User_Name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-stone-800 truncate">{u.User_Name}</p>
              <div className="flex items-center gap-1 mt-0.5">
                {u.Role === 'admin' ? <Shield size={12} className="text-indigo-500" /> : <User size={12} className="text-stone-400" />}
                <span className={`text-xs capitalize ${u.Role === 'admin' ? 'text-indigo-600 font-medium' : 'text-stone-400'}`}>{u.Role}</span>
              </div>
              <p className="text-xs text-stone-400 mt-0.5">Joined {new Date(u.CreatedAt).toLocaleDateString()}</p>
            </div>
            <button onClick={() => setConfirmDel(u)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition-colors flex-shrink-0">
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>

      <Modal title="Create New User" open={modal} onClose={() => setModal(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Username *</label>
            <input type="text" className="input" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} required placeholder="e.g. john_doe" />
          </div>
          <div>
            <label className="label">Password *</label>
            <input type="password" className="input" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required placeholder="Min 6 characters" minLength={6} />
          </div>
          <div>
            <label className="label">Role</label>
            <select className="input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Creating…' : 'Create User'}</button>
          </div>
        </form>
      </Modal>

      <Modal title="Delete User" open={!!confirmDel} onClose={() => setConfirmDel(null)}>
        <p className="text-stone-600 mb-4">Delete user <strong>{confirmDel?.User_Name}</strong>? This cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={() => setConfirmDel(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={() => handleDelete(confirmDel.UserID)} className="btn-danger flex-1 justify-center">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
