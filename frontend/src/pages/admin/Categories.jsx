import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';
import Table from '../../components/admin/Table';
import Confirm from '../../components/admin/Confirm';

const Categories = () => {
    const [cats, setCats] = useState([]);
    const [name, setName] = useState('');
    const [editing, setEditing] = useState(null);
    const [msg, setMsg] = useState('');
    const [confirm, setConfirm] = useState({ open: false, id: null });

    const load = async () => {
        try {
            const res = await adminApi.categories();
            setCats(res.data || res);
        } catch (err) { console.error(err); }
    };

    useEffect(() => { load(); }, []);

    const handleCreate = async () => {
        try {
            const res = await adminApi.createCategory({ name });
            setMsg('Category created'); setName(''); load();
        } catch (err) { setMsg(err.response?.data?.message || 'Error'); }
    };

    const handleUpdate = async () => {
        try {
            await adminApi.updateCategory(editing, { name });
            setMsg('Updated'); setEditing(null); setName(''); load();
        } catch (err) { setMsg(err.response?.data?.message || 'Error'); }
    };

    const confirmDelete = (id) => setConfirm({ open: true, id });
    const doDelete = async () => {
        try { await adminApi.deleteCategory(confirm.id); setConfirm({ open: false, id: null }); load(); } catch (err) { setMsg('Delete failed'); }
    };

    const columns = [
        { key: 'name', label: 'Name', render: (c) => c.name },
        { key: 'created', label: 'Created', render: (c) => new Date(c.createdAt).toLocaleDateString() },
        { key: 'actions', label: 'Actions', render: (c) => (
            <div className="flex gap-2">
                <button onClick={() => { setEditing(c._id); setName(c.name); }} className="px-2 py-1 bg-indigo-600 text-white rounded">Edit</button>
                <button onClick={() => confirmDelete(c._id)} className="px-2 py-1 bg-red-600 text-white rounded">Delete</button>
            </div>
        ) }
    ];

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">Category Management</h1>
            {msg && <div className="text-sm text-green-600 mb-2">{msg}</div>}
            <div className="mb-4 flex gap-2">
                <input value={name} onChange={(e) => setName(e.target.value)} className="px-3 py-2 border rounded" placeholder="Category name" />
                {editing ? (
                    <button onClick={handleUpdate} className="px-3 py-2 bg-indigo-600 text-white rounded">Update</button>
                ) : (
                    <button onClick={handleCreate} className="px-3 py-2 bg-indigo-600 text-white rounded">Add</button>
                )}
                {editing && <button onClick={() => { setEditing(null); setName(''); }} className="px-3 py-2 bg-gray-200 rounded">Cancel</button>}
            </div>

            <Table columns={columns} data={cats} />

            <Confirm open={confirm.open} title="Confirm delete" message="Delete this category?" onCancel={() => setConfirm({ open: false, id: null })} onConfirm={doDelete} />
        </div>
    );
};

export default Categories;
