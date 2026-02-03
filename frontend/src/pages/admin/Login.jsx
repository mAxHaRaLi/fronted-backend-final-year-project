import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminLogin = () => {
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { adminLogin } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const res = await adminLogin(password);
        setLoading(false);
        if (res.success) {
            navigate('/admin/dashboard');
        } else {
            setError(res.message || 'Login failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm">
                <h2 className="text-2xl font-bold mb-4">Admin Login</h2>
                {error && <div className="text-sm text-red-600 mb-2">{error}</div>}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Admin Password</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border rounded-md" />
                </div>
                <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white py-2 rounded-md">
                    {loading ? 'Signing in...' : 'Sign in'}
                </button>
            </form>
        </div>
    );
};

export default AdminLogin;
