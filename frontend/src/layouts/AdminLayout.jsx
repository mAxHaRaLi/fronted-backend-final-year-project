import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/ui/Sidebar';
import AdminNavbar from '../components/ui/AdminNavbar';

const AdminLayout = () => {
    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <AdminNavbar />
                <main className="p-6"><Outlet /></main>
            </div>
        </div>
    );
};

export default AdminLayout;
