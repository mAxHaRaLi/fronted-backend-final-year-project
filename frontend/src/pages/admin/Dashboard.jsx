import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';

const Dashboard = () => {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await adminApi.stats();
                setStats(res.data || res);
            } catch (err) {
                console.error(err);
            }
        };
        load();
    }, []);

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
            {!stats ? (
                <div>Loading...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-white rounded shadow">
                        <p className="text-sm text-gray-500">Users</p>
                        <p className="text-2xl font-bold">{stats.usersCount}</p>
                    </div>
                    <div className="p-4 bg-white rounded shadow">
                        <p className="text-sm text-gray-500">Recipes</p>
                        <p className="text-2xl font-bold">{stats.recipesCount}</p>
                    </div>
                    <div className="p-4 bg-white rounded shadow">
                        <p className="text-sm text-gray-500">Pending</p>
                        <p className="text-2xl font-bold">{stats.pending}</p>
                    </div>
                    <div className="p-4 bg-white rounded shadow">
                        <p className="text-sm text-gray-500">Approved</p>
                        <p className="text-2xl font-bold">{stats.approved}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
