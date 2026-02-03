import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const items = [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/recipes', label: 'Recipes' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/categories', label: 'Categories' },
    { to: '/admin/media', label: 'Media' },
    { to: '/admin/comments', label: 'Comments' },
];

const Sidebar = () => {
    const loc = useLocation();
    return (
        <aside className="w-64 bg-white border-r min-h-screen">
            <div className="p-6 border-b">
                <h2 className="text-xl font-bold">Admin Panel</h2>
            </div>
            <nav className="p-4">
                {items.map((it) => (
                    <Link
                        key={it.to}
                        to={it.to}
                        className={`block px-4 py-2 rounded-md mb-1 ${loc.pathname.startsWith(it.to) ? 'bg-indigo-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                    >
                        {it.label}
                    </Link>
                ))}
            </nav>
        </aside>
    );
};

export default Sidebar;
