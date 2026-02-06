import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { CheckCircle, XCircle, Clock, Eye, AlertTriangle } from 'lucide-react';

import { getRecipeImageUrl } from '../utils/imageUtils';

const MyRecipes = () => {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const res = await api.get('/recipes/mine');
                setRecipes(res.data);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const getStatusBadge = (status) => {
        const styles = {
            pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-300', icon: Clock },
            approved: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300', icon: CheckCircle },
            rejected: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300', icon: XCircle }
        };
        const style = styles[status] || styles.pending;
        const Icon = style.icon;

        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${style.bg} ${style.text} ${style.border}`}>
                <Icon className="w-3 h-3 mr-1" />
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        );
    };

    if (loading) return <div className="py-20 text-center">Loading...</div>;
    if (error) return <div className="py-20 text-center text-red-600">{error}</div>;

    return (
        <div className="max-w-4xl mx-auto py-10 px-4">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">My Recipes</h1>
                <p className="text-gray-600">Manage and track your recipe submissions</p>
            </div>

            {recipes.length === 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                    <p className="text-gray-500">You have not created any recipes yet.</p>
                    <Link to="/add-recipe" className="mt-4 inline-block px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
                        Create Your First Recipe
                    </Link>
                </div>
            )}

            <div className="space-y-4">
                {recipes.map(r => {
                    const img = getRecipeImageUrl(r);
                    return (
                        <div key={`${r._id}-${img}`} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between gap-4">
                                <div className="w-32 h-32 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                                    <img
                                        key={`${r._id}-${getRecipeImageUrl(r)}`}
                                        src={getRecipeImageUrl(r)}
                                        alt={r.title}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Link to={`/recipes/${r._id}`} className="text-xl font-bold text-gray-900 hover:text-indigo-600 transition">
                                            {r.title}
                                        </Link>
                                        {getStatusBadge(r.approvalStatus)}
                                    </div>
                                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{r.description}</p>

                                    {/* Pending Status Message */}
                                    {r.approvalStatus === 'pending' && (
                                        <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-3">
                                            <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-sm font-medium text-yellow-800">Awaiting Approval</p>
                                                <p className="text-xs text-yellow-700 mt-1">Your recipe is under review by our admin team. It will be published once approved.</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Rejection Reason */}
                                    {r.approvalStatus === 'rejected' && r.rejectionReason && (
                                        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg mb-3">
                                            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-red-800 mb-1">Rejection Reason:</p>
                                                <p className="text-sm text-red-700">{r.rejectionReason}</p>
                                                <p className="text-xs text-red-600 mt-2">Please update your recipe and resubmit for approval.</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Approved Status Message */}
                                    {r.approvalStatus === 'approved' && (
                                        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg mb-3">
                                            <CheckCircle className="w-5 h-5 text-green-600" />
                                            <p className="text-sm text-green-800">This recipe is published and visible to everyone!</p>
                                        </div>
                                    )}

                                    {/* Recipe Meta */}
                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                        {r.tags && r.tags.length > 0 && (
                                            <span className="px-2 py-1 bg-gray-100 rounded">{r.tags[0]}</span>
                                        )}
                                        {r.servings && <span>🍽️ {r.servings}</span>}
                                        {r.cookTime && <span>⏱️ {r.cookTime}</span>}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Link
                                        to={`/recipes/${r._id}`}
                                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm font-medium whitespace-nowrap"
                                    >
                                        <Eye className="w-4 h-4" />
                                        View
                                    </Link>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default MyRecipes;
