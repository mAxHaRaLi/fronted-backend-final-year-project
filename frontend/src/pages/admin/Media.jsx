import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';
import Confirm from '../../components/admin/Confirm';

const Media = () => {
    const [items, setItems] = useState([]);
    const [msg, setMsg] = useState('');
    const [confirm, setConfirm] = useState({ open: false, id: null });

    const load = async () => {
        try {
            const res = await adminApi.media();
            setItems(res.data || res);
        } catch (err) { console.error(err); }
    };

    useEffect(() => { load(); }, []);

    const confirmDelete = (id) => setConfirm({ open: true, id });
    const doDelete = async () => {
        try {
            await adminApi.deleteMedia(confirm.id);
            setConfirm({ open: false, id: null });
            setMsg('Deleted');
            load();
        } catch (err) {
            setMsg('Delete failed');
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">Media Management</h1>
            {msg && <div className="text-sm text-green-600 mb-2">{msg}</div>}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {items.map(i => (
                    <div key={i.mediaId} className="bg-white rounded shadow p-2">
                        <div className="h-40 bg-gray-100 overflow-hidden mb-2">
                            <img key={i.mediaId} src={i.url.startsWith('http') ? i.url : `http://localhost:5000${i.url}`} alt="media" className="w-full h-full object-cover" />
                        </div>
                        <div className="text-sm text-gray-700 mb-2">{i.recipeTitle}</div>
                        <div className="flex gap-2">
                            <button onClick={() => window.open(i.url.startsWith('http') ? i.url : `http://localhost:5000${i.url}`, '_blank')} className="px-2 py-1 bg-gray-200 rounded">Open</button>
                            <button onClick={() => confirmDelete(i.mediaId)} className="px-2 py-1 bg-red-600 text-white rounded">Delete</button>
                        </div>
                    </div>
                ))}
            </div>

            <Confirm open={confirm.open} title="Delete media" message="Delete this media item?" onCancel={() => setConfirm({ open: false, id: null })} onConfirm={doDelete} />
        </div>
    );
};

export default Media;
