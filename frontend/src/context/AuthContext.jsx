import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (token && storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const response = await api.post('/auth/login', { email, password });
            const { token, user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            setUser(user);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed'
            };
        }
    };

    const register = async (userData) => {
        try {
            const response = await api.post('/auth/register', userData);
            const { token, user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            setUser(user);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Registration failed'
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const updateProfile = async (data) => {
        try {
            let response;
            // If avatar is a File, send multipart/form-data
            if (data && data.avatar instanceof File) {
                const form = new FormData();
                if (data.name) form.append('name', data.name);
                if (data.username) form.append('username', data.username);
                if (data.email) form.append('email', data.email);
                form.append('avatar', data.avatar);
                response = await api.put('/users/profile', form, { headers: { 'Content-Type': 'multipart/form-data' } });
            } else {
                response = await api.put('/users/profile', data);
            }
            const updated = response.data;
            localStorage.setItem('user', JSON.stringify(updated));
            setUser(updated);
            return { success: true, user: updated };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Update failed' };
        }
    };

    const adminLogin = async (password) => {
        try {
            const response = await api.post('/admin/login', { password });
            const { token, user } = response.data;
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            setUser(user);
            return { success: true };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Admin login failed' };
        }
    };

    const changePassword = async ({ currentPassword, newPassword }) => {
        try {
            await api.put('/users/profile/password', { currentPassword, newPassword });
            return { success: true };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Password change failed' };
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading, updateProfile, changePassword, adminLogin }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
