import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ScrollToTop from './components/ScrollToTop';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Recipes from './pages/Recipes';
import RecipeDetails from './pages/RecipeDetails';
import Profile from './pages/Profile';
import AdminUsers from './pages/AdminUsers';
import AdminRecipes from './pages/AdminRecipes';
import AdminLayout from './layouts/AdminLayout';
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
const AdminComments = React.lazy(() => import('./pages/admin/Comments'));
const AdminCategories = React.lazy(() => import('./pages/admin/Categories'));
const AdminMedia = React.lazy(() => import('./pages/admin/Media'));
import AddRecipe from './pages/AddRecipe';
import CreateRecipe from './pages/CreateRecipe';
import MyRecipes from './pages/MyRecipes';

function App() {
    return (
        <Router>
            <ScrollToTop />
            <ErrorBoundary>
                <AuthProvider>
                    <Layout>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/recipes" element={<Recipes />} />
                            <Route path="/recipes/:id" element={<RecipeDetails />} />
                            <Route path="/profile" element={<Profile />} />
                            <Route path="/add-recipe" element={<AddRecipe />} />
                            <Route path="/create-recipe" element={<CreateRecipe />} />
                            <Route path="/my-recipes" element={<MyRecipes />} />

                            {/* Admin routes */}
                            <Route path="/admin/login" element={<AdminLogin />} />
                            <Route path="/admin/*" element={<AdminLayout />}>
                                <Route index element={<AdminDashboard />} />
                                <Route path="dashboard" element={<AdminDashboard />} />
                                <Route path="recipes" element={<AdminRecipes />} />
                                <Route path="users" element={<AdminUsers />} />
                                <Route path="comments" element={<Suspense fallback={<div>Loading...</div>}><AdminComments /></Suspense>} />
                                <Route path="categories" element={<Suspense fallback={<div>Loading...</div>}><AdminCategories /></Suspense>} />
                                <Route path="media" element={<Suspense fallback={<div>Loading...</div>}><AdminMedia /></Suspense>} />
                            </Route>
                        </Routes>
                    </Layout>
                </AuthProvider>
            </ErrorBoundary>
        </Router>
    );
}

export default App;
