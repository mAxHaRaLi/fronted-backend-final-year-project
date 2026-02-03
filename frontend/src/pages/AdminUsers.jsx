import React, { useEffect, useState } from 'react';
import api from '../services/api';
import adminApi from '../services/adminApi';
import Table from '../components/admin/Table';
import Confirm from '../components/admin/Confirm';
import { useAuth } from '../context/AuthContext';

const AdminUsers = () => {
    const { user } = useAuth();
    const [users, setUsers] = useState([]);
    const [msg, setMsg] = useState('');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const pageSize = 12;
    const [selected, setSelected] = useState(new Set());
    const [confirmState, setConfirmState] = useState({ open: false, action: null, ids: [] });

    useEffect(() => {
        if (user?.role !== 'admin') return;
        const load = async () => {
            try {
                const res = await adminApi.users();
                setUsers(res.data || res);
            } catch (err) {
                console.error(err);
            }
        };
        load();
    }, [user]);

    const changeRole = async (id, role) => {
        try {
            await api.put(`/users/${id}/role`, { role });
            setMsg('Role updated');
            const res = await adminApi.users();
            setUsers(res.data || res);
        } catch (err) {
            setMsg(err.response?.data?.message || 'Error');
        }
    };

    const toggleActive = async (id, active) => {
        try {
            if (active) {
                await adminApi.unblockUser(id);
            } else {
                await adminApi.blockUser(id);
            }
            setMsg('User status updated');
            const res = await adminApi.users();
            setUsers(res.data || res);
        } catch (err) {
            setMsg(err.response?.data?.message || 'Error');
        }
    };

    const removeUser = async (id) => {
        if (!confirm('Delete user?')) return;
        try {
            await adminApi.deleteUser(id);
            setMsg('User deleted');
            setUsers(prev => prev.filter(u => u._id !== id));
        } catch (err) {
            setMsg(err.response?.data?.message || 'Error');
        }
    };

    if (user?.role !== 'admin') return <p className="p-6">Access denied</p>;

    const filtered = users.filter(u => u.username?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()));
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

    const columns = [
        { key: 'select', label: '', render: (u) => (
            <input type="checkbox" checked={selected.has(u._id)} onChange={(e) => {
                const s = new Set(selected);
                if (e.target.checked) s.add(u._id); else s.delete(u._id);
                setSelected(s);
            }} />
        ) },
        { key: 'username', label: 'Username', render: (u) => <div className="font-medium">{u.username}</div> },
        { key: 'email', label: 'Email', render: (u) => u.email },
        {
            key: 'role',
            label: 'Role',
            render: (u) => (
                <select value={u.role} onChange={(e) => changeRole(u._id, e.target.value)} className="px-2 py-1 border rounded">
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                </select>
            ),
        },
        { key: 'active', label: 'Active', render: (u) => (u.isActive ? 'Yes' : 'No') },
        {
            key: 'actions',
            label: 'Actions',
            render: (u) => (
                <div className="flex gap-2">
                    <button onClick={() => toggleActive(u._id, u.isActive)} className="px-2 py-1 bg-yellow-500 text-white rounded">{u.isActive ? 'Block' : 'Unblock'}</button>
                    <button onClick={() => removeUser(u._id)} className="px-2 py-1 bg-red-600 text-white rounded">Delete</button>
                </div>
            ),
        },
    ];

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">User Management</h1>
            {msg && <p className="text-sm text-green-600">{msg}</p>}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="bg-white rounded border px-3 py-1 flex items-center gap-2">
                        <input placeholder="Search users..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="outline-none text-sm" />
                    </div>
                    <button onClick={() => { if (selected.size) setConfirmState({ open: true, action: 'block', ids: Array.from(selected) }); else alert('No users selected'); }} className="px-3 py-1 rounded bg-yellow-500 text-white">Block Selected</button>
                    <button onClick={() => { if (selected.size) setConfirmState({ open: true, action: 'unblock', ids: Array.from(selected) }); else alert('No users selected'); }} className="px-3 py-1 rounded bg-green-600 text-white">Unblock Selected</button>
                    <button onClick={() => { if (selected.size) setConfirmState({ open: true, action: 'delete', ids: Array.from(selected) }); else alert('No users selected'); }} className="px-3 py-1 rounded bg-red-600 text-white">Delete Selected</button>
                </div>
            </div>

            <Table columns={columns} data={paginated} />

            <div className="mt-4 flex items-center justify-between">
                <div className="text-sm text-gray-600">{filtered.length} users</div>
                <div className="flex items-center gap-2">
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} className="px-3 py-1 bg-white border rounded">Prev</button>
                    <div className="px-3 py-1">{page} / {totalPages}</div>
                    <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="px-3 py-1 bg-white border rounded">Next</button>
                </div>
            </div>

            <Confirm open={confirmState.open} title="Confirm action" message={`Are you sure you want to ${confirmState.action} ${confirmState.ids.length} users?`} onCancel={() => setConfirmState({ open: false, action: null, ids: [] })} onConfirm={async () => {
                const ids = confirmState.ids; const action = confirmState.action;
                setConfirmState({ open: false, action: null, ids: [] });
                try {
                    if (action === 'block') await Promise.all(ids.map(id => adminApi.blockUser(id))); else if (action === 'unblock') await Promise.all(ids.map(id => adminApi.unblockUser(id))); else if (action === 'delete') await Promise.all(ids.map(id => adminApi.deleteUser(id)));
                    setSelected(new Set());
                    const res = await adminApi.users();
                    setUsers(res.data || res);
                } catch (err) { console.error('Bulk user action failed', err); alert('Bulk action failed'); }
            }} />
        </div>
    );
};

export default AdminUsers;
