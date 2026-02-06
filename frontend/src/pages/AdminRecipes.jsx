import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CheckCircle, XCircle, Eye, Clock, Users, ChefHat } from 'lucide-react';
import Table from '../components/admin/Table';
import Confirm from '../components/admin/Confirm';
import { motion } from 'framer-motion';
import { getRecipeImageUrl } from '../utils/imageUtils';

const AdminRecipes = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedRecipe, setSelectedRecipe] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0, total: 0 });

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }
        loadRecipes();
    }, [user, filter]);

    const loadRecipes = async () => {
        setLoading(true);
        try {
            const params = filter !== 'all' ? { status: filter } : {};
            const res = await api.get('/recipes/admin/all', { params });
            const list = res.data.recipes || [];
            setRecipes(list);

            // Calculate stats from returned list (simpler than extra request)
            setStats({
                pending: list.filter(r => r.approvalStatus === 'pending').length,
                approved: list.filter(r => r.approvalStatus === 'approved').length,
                rejected: list.filter(r => r.approvalStatus === 'rejected').length,
                total: list.length
            });
        } catch (error) {
            console.error('Failed to load recipes:', error);
            alert('Failed to load recipes');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (recipeId) => {
        if (!confirm('Approve this recipe?')) return;
        try {
            await api.put(`/recipes/${recipeId}/approve`);
            alert('Recipe approved successfully!');
            loadRecipes();
        } catch (error) {
            console.error('Failed to approve recipe:', error);
            alert(error.response?.data?.message || 'Failed to approve recipe');
        }
    };

    const handleReject = async () => {
        if (!selectedRecipe || !rejectionReason.trim()) {
            alert('Please provide a rejection reason');
            return;
        }
        try {
            await api.put(`/recipes/${selectedRecipe._id}/reject`, { reason: rejectionReason });
            alert('Recipe rejected');
            setShowRejectModal(false);
            setRejectionReason('');
            setSelectedRecipe(null);
            loadRecipes();
        } catch (error) {
            console.error('Failed to reject recipe:', error);
            alert(error.response?.data?.message || 'Failed to reject recipe');
        }
    };

    const handleDelete = async (recipeId) => {
        if (!confirm('Delete this recipe permanently?')) return;
        try {
            await api.delete(`/recipes/${recipeId}`);
            alert('Recipe deleted');
            loadRecipes();
        } catch (err) {
            console.error('Delete failed', err);
            alert(err.response?.data?.message || 'Failed to delete recipe');
        }
    };

    const openDetails = async (recipe) => {
        // If minimal data passed, fetch full
        if (!recipe.description || !recipe.ingredients) {
            try {
                const res = await api.get(`/recipes/${recipe._id}`);
                setSelectedRecipe(res.data);
            } catch (err) {
                console.error('Failed to fetch recipe details', err);
                alert('Failed to fetch details');
                return;
            }
        } else {
            setSelectedRecipe(recipe);
        }
        setShowDetails(true);
    };

    const [showDetails, setShowDetails] = useState(false);
    const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const pageSize = 9;
    const [selected, setSelected] = useState(new Set());
    const [confirmState, setConfirmState] = useState({ open: false, action: null, ids: [] });

    const openRejectModal = (recipe) => {
        setSelectedRecipe(recipe);
        setRejectionReason('');
        setShowRejectModal(true);
    };

    const getStatusBadge = (status) => {
        const styles = {
            pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
            approved: 'bg-green-100 text-green-800 border-green-300',
            rejected: 'bg-red-100 text-red-800 border-red-300'
        };
        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${styles[status]}`}>
                {status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                {status === 'approved' && <CheckCircle className="w-3 h-3 mr-1" />}
                {status === 'rejected' && <XCircle className="w-3 h-3 mr-1" />}
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        );
    };

    // Derived lists for search/pagination
    const filtered = recipes.filter(r => r.title?.toLowerCase().includes(search.toLowerCase()));
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

    if (!user || user.role !== 'admin') {
        return <div className="p-6 text-center">Access Denied</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 flex items-center gap-3">
                        <ChefHat className="w-10 h-10 text-indigo-600" />
                        Recipe Management
                    </h1>
                    <p className="mt-2 text-gray-600">Approve or reject user-submitted recipes</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-6 border border-yellow-200 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-yellow-600 text-sm font-medium">Pending</p>
                                <p className="text-3xl font-bold text-yellow-900">{stats.pending}</p>
                            </div>
                            <Clock className="w-12 h-12 text-yellow-400" />
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-green-600 text-sm font-medium">Approved</p>
                                <p className="text-3xl font-bold text-green-900">{stats.approved}</p>
                            </div>
                            <CheckCircle className="w-12 h-12 text-green-400" />
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-6 border border-red-200 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-red-600 text-sm font-medium">Rejected</p>
                                <p className="text-3xl font-bold text-red-900">{stats.rejected}</p>
                            </div>
                            <XCircle className="w-12 h-12 text-red-400" />
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl p-6 border border-indigo-200 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-indigo-600 text-sm font-medium">Total</p>
                                <p className="text-3xl font-bold text-indigo-900">{stats.total}</p>
                            </div>
                            <ChefHat className="w-12 h-12 text-indigo-400" />
                        </div>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 p-2 flex gap-2">
                    {['all', 'pending', 'approved', 'rejected'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-all ${filter === f
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Toolbar: Filter + View Toggle */}
                <div className="flex items-center justify-between mb-4">
                    <div />
                    <div className="flex gap-2">
                        <button onClick={() => setViewMode('cards')} className={`px-3 py-1 rounded ${viewMode === 'cards' ? 'bg-indigo-600 text-white' : 'bg-white border'}`}>Cards</button>
                        <button onClick={() => setViewMode('table')} className={`px-3 py-1 rounded ${viewMode === 'table' ? 'bg-indigo-600 text-white' : 'bg-white border'}`}>Table</button>
                    </div>
                </div>

                {/* Recipes List */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-white rounded border px-3 py-1 flex items-center gap-2">
                            <input placeholder="Search recipes..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="outline-none text-sm" />
                        </div>
                        <button onClick={() => { if (selected.size > 0) setConfirmState({ open: true, action: 'approve', ids: Array.from(selected) }); else alert('No recipes selected'); }} className="px-3 py-1 rounded bg-green-600 text-white">Approve Selected</button>
                        <button onClick={() => { if (selected.size > 0) setConfirmState({ open: true, action: 'delete', ids: Array.from(selected) }); else alert('No recipes selected'); }} className="px-3 py-1 rounded bg-red-600 text-white">Delete Selected</button>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setViewMode('cards')} className={`px-3 py-1 rounded ${viewMode === 'cards' ? 'bg-indigo-600 text-white' : 'bg-white border'}`}>Cards</button>
                        <button onClick={() => setViewMode('table')} className={`px-3 py-1 rounded ${viewMode === 'table' ? 'bg-indigo-600 text-white' : 'bg-white border'}`}>Table</button>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                        <p className="mt-4 text-gray-600">Loading recipes...</p>
                    </div>
                ) : recipes.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                        <ChefHat className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">No recipes found</p>
                    </div>
                ) : (
                    viewMode === 'cards' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {paginated.map((recipe) => {
                                const img = getRecipeImageUrl(recipe);
                                return (
                                    <motion.div
                                        key={`${recipe._id}-${img}`}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow"
                                    >
                                        {/* Image */}
                                        <div className="h-48 bg-gray-200 relative overflow-hidden">
                                            <input type="checkbox" checked={selected.has(recipe._id)} onChange={(e) => {
                                                const s = new Set(selected);
                                                if (e.target.checked) s.add(recipe._id); else s.delete(recipe._id);
                                                setSelected(s);
                                            }} className="absolute left-3 top-3 z-10 w-4 h-4" />
                                            <img
                                                key={`${recipe._id}-${getRecipeImageUrl(recipe)}`}
                                                src={getRecipeImageUrl(recipe)}
                                                alt={recipe.title}
                                                className="w-full h-full object-cover"
                                            />
                                            <div className="absolute top-3 right-3">
                                                {getStatusBadge(recipe.approvalStatus)}
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="p-5">
                                            <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2">
                                                {recipe.title}
                                            </h3>
                                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                                {recipe.description}
                                            </p>

                                            {/* Owner Info */}
                                            <div className="flex items-center gap-2 mb-4 text-sm text-gray-500">
                                                <Users className="w-4 h-4" />
                                                <span>By {recipe.owner?.username || 'Unknown'}</span>
                                            </div>

                                            {/* Rejection Reason */}
                                            {recipe.approvalStatus === 'rejected' && recipe.rejectionReason && (
                                                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                                    <p className="text-xs font-medium text-red-800 mb-1">Rejection Reason:</p>
                                                    <p className="text-sm text-red-700">{recipe.rejectionReason}</p>
                                                </div>
                                            )}

                                            {/* Action Buttons */}
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => openDetails(recipe)}
                                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm font-medium"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                    View
                                                </button>
                                                {recipe.approvalStatus !== 'approved' && (
                                                    <button
                                                        onClick={() => handleApprove(recipe._id)}
                                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
                                                    >
                                                        <CheckCircle className="w-4 h-4" />
                                                        Approve
                                                    </button>
                                                )}
                                                {recipe.approvalStatus !== 'rejected' && (
                                                    <button
                                                        onClick={() => openRejectModal(recipe)}
                                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm font-medium"
                                                    >
                                                        <XCircle className="w-4 h-4" />
                                                        Reject
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(recipe._id)}
                                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition text-sm font-medium"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    ) : (
                        // Table view
                        <Table
                            columns={[
                                {
                                    key: 'title',
                                    label: 'Title',
                                    render: (r) => (
                                        <div className="flex items-center gap-3">
                                            <div className="w-14 h-10 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                                                <img
                                                    key={`${r._id}-${getRecipeImageUrl(r)}`}
                                                    src={getRecipeImageUrl(r)}
                                                    alt="thumb"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div>
                                                <div className="font-medium">{r.title}</div>
                                                <div className="text-xs text-gray-500">{r.description?.slice(0, 80)}</div>
                                            </div>
                                        </div>
                                    ),
                                },
                                { key: 'owner', label: 'Owner', render: (r) => r.owner?.username || 'Unknown' },
                                { key: 'status', label: 'Status', render: (r) => getStatusBadge(r.approvalStatus) },
                                { key: 'created', label: 'Created', render: (r) => new Date(r.createdAt).toLocaleDateString() },
                                {
                                    key: 'actions',
                                    label: 'Actions',
                                    render: (r) => (
                                        <div className="flex gap-2">
                                            <button onClick={() => openDetails(r)} className="px-2 py-1 bg-gray-100 rounded">View</button>
                                            {r.approvalStatus !== 'approved' && <button onClick={() => handleApprove(r._id)} className="px-2 py-1 bg-green-600 text-white rounded">Approve</button>}
                                            {r.approvalStatus !== 'rejected' && <button onClick={() => openRejectModal(r)} className="px-2 py-1 bg-red-600 text-white rounded">Reject</button>}
                                            <button onClick={() => handleDelete(r._id)} className="px-2 py-1 bg-gray-300 rounded">Delete</button>
                                        </div>
                                    ),
                                },
                            ]}
                            data={filtered}
                        />
                    )
                )}
            </div>

            {/* Pagination Controls */}
            <div className="mt-6 flex items-center justify-between px-4">
                <div className="text-sm text-gray-600">{filtered.length} recipes</div>
                <div className="flex items-center gap-2">
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} className="px-3 py-1 bg-white border rounded">Prev</button>
                    <div className="px-3 py-1">{page} / {totalPages}</div>
                    <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="px-3 py-1 bg-white border rounded">Next</button>
                </div>
            </div>

            <Confirm
                open={confirmState.open}
                title="Confirm action"
                message={`Are you sure you want to ${confirmState.action} ${confirmState.ids.length} recipes?`}
                onCancel={() => setConfirmState({ open: false, action: null, ids: [] })}
                onConfirm={async () => {
                    const ids = confirmState.ids;
                    const action = confirmState.action;
                    setConfirmState({ open: false, action: null, ids: [] });
                    try {
                        if (action === 'approve') {
                            await Promise.all(ids.map(id => api.put(`/recipes/${id}/approve`)));
                        } else if (action === 'delete') {
                            await Promise.all(ids.map(id => api.delete(`/recipes/${id}`)));
                        }
                        setSelected(new Set());
                        loadRecipes();
                    } catch (err) {
                        console.error('Bulk action failed', err);
                        alert('Bulk action failed');
                    }
                }}
            />

            {/* Reject Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl"
                    >
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Reject Recipe</h3>
                        <p className="text-gray-600 mb-4">Please provide a reason for rejecting this recipe:</p>
                        <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none mb-4"
                            rows={4}
                            placeholder="e.g., Missing ingredients list, unclear instructions, etc."
                        />
                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowRejectModal(false);
                                    setSelectedRecipe(null);
                                    setRejectionReason('');
                                }}
                                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReject}
                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                            >
                                Reject Recipe
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Details Modal */}
            {showDetails && selectedRecipe && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-3xl w-full shadow-2xl overflow-auto max-h-[90vh]">
                        <div className="flex justify-between items-start gap-4 mb-4">
                            <h3 className="text-xl font-bold text-gray-900">{selectedRecipe.title}</h3>
                            <div className="text-sm text-gray-500">By {selectedRecipe.owner?.username || 'Unknown'}</div>
                        </div>

                        {/* Images */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="h-64 bg-gray-100 rounded overflow-hidden">
                                <img
                                    key={selectedRecipe._id}
                                    src={getRecipeImageUrl(selectedRecipe)}
                                    alt="media"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div>
                                <p className="text-sm text-gray-700 mb-2">{selectedRecipe.description}</p>
                                <div className="mb-2">
                                    <h4 className="font-medium">Ingredients</h4>
                                    <ul className="list-disc ml-5 text-sm text-gray-700">
                                        {(selectedRecipe.ingredients || []).map((ing, idx) => (
                                            <li key={idx}>{typeof ing === 'string' ? ing : ing.name || ing.text}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-medium">Instructions</h4>
                                    <div className="prose text-sm text-gray-700" dangerouslySetInnerHTML={{ __html: selectedRecipe.instructions || '' }} />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowDetails(false)} className="px-4 py-2 bg-gray-200 rounded">Close</button>
                            {selectedRecipe.approvalStatus !== 'approved' && (
                                <button onClick={() => { handleApprove(selectedRecipe._id); setShowDetails(false); }} className="px-4 py-2 bg-green-600 text-white rounded">Approve</button>
                            )}
                            {selectedRecipe.approvalStatus !== 'rejected' && (
                                <button onClick={() => { openRejectModal(selectedRecipe); setShowDetails(false); }} className="px-4 py-2 bg-red-600 text-white rounded">Reject</button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminRecipes;
