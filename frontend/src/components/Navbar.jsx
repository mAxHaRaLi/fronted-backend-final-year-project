import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, ChefHat, User, LogOut, Shield, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './ui/Button';
import api from '../services/api';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [pendingCount, setPendingCount] = useState(0);
    const [showAdminMenu, setShowAdminMenu] = useState(false);

    useEffect(() => {
        if (user && user.role === 'admin') {
            const loadPendingCount = async () => {
                try {
                    const res = await api.get('/recipes/admin/pending');
                    setPendingCount(res.data.length || 0);
                } catch (err) {
                    console.error('Failed to load pending count:', err);
                }
            };
            loadPendingCount();
        }
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justifying-between h-16 items-center">
                    <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => navigate('/')}>
                        <ChefHat className="h-8 w-8 text-primary" />
                        <span className="ml-2 text-xl font-bold bg-gradient-to-r from-primary to-indigo-600 bg-clip-text text-transparent">
                            RecipeMaker
                        </span>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-8">
                        <Link to="/" className="text-gray-600 hover:text-primary transition-colors">Home</Link>
                        <Link to="/recipes" className="text-gray-600 hover:text-primary transition-colors">Recipes</Link>
                        {user && (
                            <Link to="/add-recipe" className="text-gray-600 hover:text-primary transition-colors">Add Recipe</Link>
                        )}
                        {user && (
                            <Link to="/my-recipes" className="text-gray-600 hover:text-primary transition-colors">My Recipes</Link>
                        )}

                        {user ? (
                            <div className="flex items-center space-x-4">
                                {/* Admin Menu */}
                                {user.role === 'admin' && (
                                    <div className="relative">
                                        <button
                                            onClick={() => setShowAdminMenu(!showAdminMenu)}
                                            className="flex items-center text-indigo-600 hover:text-indigo-700 font-medium"
                                        >
                                            <Shield className="h-5 w-5 mr-1" />
                                            <span>Admin</span>
                                            {pendingCount > 0 && (
                                                <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                                                    {pendingCount}
                                                </span>
                                            )}
                                        </button>
                                        {showAdminMenu && (
                                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                                                <Link
                                                    to="/admin/recipes"
                                                    className="block px-4 py-2 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                                                    onClick={() => setShowAdminMenu(false)}
                                                >
                                                    Manage Recipes
                                                    {pendingCount > 0 && (
                                                        <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                                                            {pendingCount}
                                                        </span>
                                                    )}
                                                </Link>
                                                <Link
                                                    to="/admin/users"
                                                    className="block px-4 py-2 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                                                    onClick={() => setShowAdminMenu(false)}
                                                >
                                                    Manage Users
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                )}
                                <Link to="/profile" className="flex items-center text-gray-700 hover:text-primary">
                                    <User className="h-5 w-5 mr-1" />
                                    <span>{user.name}</span>
                                </Link>
                                <Button variant="ghost" onClick={handleLogout} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                                    <LogOut className="h-5 w-5" />
                                </Button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-4">
                                <Link to="/login">
                                    <Button variant="ghost">Login</Button>
                                </Link>
                                <Link to="/register">
                                    <Button variant="primary">Get Started</Button>
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="text-gray-600 hover:text-gray-900 focus:outline-none"
                        >
                            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-white border-t border-gray-100"
                    >
                        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                            <Link to="/" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-primary hover:bg-gray-50">Home</Link>
                            <Link to="/recipes" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-primary hover:bg-gray-50">Recipes</Link>
                            {user && (
                                <Link to="/add-recipe" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-primary hover:bg-gray-50">Add Recipe</Link>
                            )}
                            {user && (
                                <Link to="/my-recipes" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-primary hover:bg-gray-50">My Recipes</Link>
                            )}
                            {user ? (
                                <>
                                    {user.role === 'admin' && (
                                        <>
                                            <Link to="/admin/recipes" className="block px-3 py-2 rounded-md text-base font-medium text-indigo-600 hover:bg-indigo-50 font-semibold">
                                                Admin: Recipes {pendingCount > 0 && `(${pendingCount})`}
                                            </Link>
                                            <Link to="/admin/users" className="block px-3 py-2 rounded-md text-base font-medium text-indigo-600 hover:bg-indigo-50 font-semibold">
                                                Admin: Users
                                            </Link>
                                        </>
                                    )}
                                    <Link to="/profile" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-primary hover:bg-gray-50">Profile</Link>
                                    <button onClick={handleLogout} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-500 hover:bg-red-50">Logout</button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-primary hover:bg-gray-50">Login</Link>
                                    <Link to="/register" className="block px-3 py-2 rounded-md text-base font-medium text-primary hover:bg-indigo-50">Register</Link>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
