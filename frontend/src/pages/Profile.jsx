import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Profile = () => {
    const { user, updateProfile, changePassword } = useAuth();
    const [profile, setProfile] = useState({});
    const [message, setMessage] = useState('');
    const [pwMsg, setPwMsg] = useState('');
    const [pwData, setPwData] = useState({ currentPassword: '', newPassword: '' });

    useEffect(() => {
        const load = async () => {
            try {
                const res = await api.get('/users/profile');
                setProfile(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        load();
    }, []);

    const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        const result = await updateProfile({ name: profile.name, username: profile.username, email: profile.email, avatar: profile.avatar });
        if (result.success) setMessage('Profile updated');
        else setMessage(result.message || 'Update failed');
    };

    const submitPassword = async (e) => {
        e.preventDefault();
        const result = await changePassword(pwData);
        if (result.success) {
            setPwMsg('Password changed');
            setPwData({ currentPassword: '', newPassword: '' });
        } else setPwMsg(result.message || 'Password change failed');
    };

    if (!profile) return null;

    return (
        <div className="max-w-xl mx-auto py-10">
            <h1 className="text-2xl font-bold mb-4">Profile</h1>

            <form onSubmit={submit} className="space-y-3">
                <div>
                    <label className="block text-sm">Username</label>
                    <input name="username" value={profile.username || ''} onChange={handleChange} className="w-full border p-2" />
                </div>
                <div>
                    <label className="block text-sm">Name</label>
                    <input name="name" value={profile.name || ''} onChange={handleChange} className="w-full border p-2" />
                </div>
                <div>
                    <label className="block text-sm">Email</label>
                    <input name="email" value={profile.email || ''} onChange={handleChange} className="w-full border p-2" />
                </div>
                <div>
                    <label className="block text-sm">Avatar</label>
                    {profile.avatar && typeof profile.avatar === 'string' && (
                        <div className="mb-2">
                            <img src={profile.avatar} alt="avatar" className="h-20 w-20 object-cover rounded" />
                        </div>
                    )}
                    <input type="file" name="avatar" onChange={e => setProfile({ ...profile, avatar: e.target.files[0] })} className="w-full" />
                </div>
                <button className="bg-blue-600 text-white px-4 py-2">Save Profile</button>
                {message && <p className="text-sm text-green-600">{message}</p>}
            </form>

            <hr className="my-6" />

            <h2 className="text-xl font-semibold mb-3">Change Password</h2>
            <form onSubmit={submitPassword} className="space-y-3">
                <div>
                    <label className="block text-sm">Current Password</label>
                    <input type="password" value={pwData.currentPassword} onChange={e => setPwData({ ...pwData, currentPassword: e.target.value })} className="w-full border p-2" />
                </div>
                <div>
                    <label className="block text-sm">New Password</label>
                    <input type="password" value={pwData.newPassword} onChange={e => setPwData({ ...pwData, newPassword: e.target.value })} className="w-full border p-2" />
                </div>
                <button className="bg-green-600 text-white px-4 py-2">Change Password</button>
                {pwMsg && <p className="text-sm text-green-600">{pwMsg}</p>}
            </form>

            {user?.role === 'admin' && (
                <p className="mt-6 text-sm text-gray-500">You are an admin — manage users from the Admin area.</p>
            )}
        </div>
    );
};

export default Profile;
