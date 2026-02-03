import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';
import { useAuth } from '../../context/AuthContext';

const Comments = () => {
    const { user } = useAuth();
    const [comments, setComments] = useState([]);
    const [msg, setMsg] = useState('');

    useEffect(() => {
        if (user?.role !== 'admin') return;
        const load = async () => {
            try {
                const res = await adminApi.comments();
                setComments(res.data || res);
            } catch (err) {
                console.error(err);
            }
        };
        load();
    }, [user]);

    const remove = async (id) => {
        if (!confirm('Delete comment?')) return;
        try {
            await adminApi.deleteComment(id);
            setComments(prev => prev.filter(c => c._id !== id));
            setMsg('Comment deleted');
        } catch (err) {
            setMsg(err.response?.data?.message || 'Error');
        }
    };

    if (user?.role !== 'admin') return <p className="p-6">Access denied</p>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">Comment Moderation</h1>
            {msg && <p className="text-sm text-green-600">{msg}</p>}
            <div className="space-y-4">
                {comments.map(c => (
                    <div key={c._id} className="p-4 bg-white rounded shadow">
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="text-sm font-medium">{c.owner?.username || 'Unknown'}</div>
                                <div className="text-xs text-gray-500">on recipe {c.recipe}</div>
                            </div>
                            <div className="text-sm text-gray-500">{new Date(c.createdAt).toLocaleString()}</div>
                        </div>
                        <p className="mt-3 text-sm text-gray-700">{c.comment}</p>
                        <div className="mt-3 flex gap-2">
                            <button onClick={() => remove(c._id)} className="px-3 py-1 bg-red-600 text-white rounded">Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Comments;
