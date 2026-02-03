import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminNavbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <header className="flex items-center justify-between px-6 py-3 bg-white border-b">
            <div className="text-lg font-semibold">Admin</div>
            <div className="flex items-center gap-4">
                <div className="text-sm text-gray-600">{user?.username || 'Admin'}</div>
                <button onClick={handleLogout} className="px-3 py-1 rounded-md bg-red-600 text-white text-sm">Logout</button>
            </div>
        </header>
    );
};

export default AdminNavbar;
