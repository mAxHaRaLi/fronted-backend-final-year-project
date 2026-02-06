import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Users, Calendar, ChefHat, ArrowLeft, Heart, Share2, Star } from 'lucide-react';
import api, { getRecipeById, toggleLike, getReviewsForRecipe, postReview } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getRecipeImageUrl } from '../utils/imageUtils';

const RecipeDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [recipe, setRecipe] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('ingredients');
    const [shareText, setShareText] = useState('');
    const [message, setMessage] = useState('');
    const [likesCount, setLikesCount] = useState(0);
    const [liked, setLiked] = useState(false);
    const [reviews, setReviews] = useState([]);
    const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const data = await getRecipeById(id);
                setRecipe(data);
                setLikesCount(data.likes ? data.likes.length : 0);
                setLiked(user && data.likes && data.likes.map(l => String(l)).includes(String(user?._id)));
                const r = await getReviewsForRecipe(id);
                setReviews(r);
            } catch (err) {
                console.error(err);
                setError("Failed to load recipe details.");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    const share = async () => {
        if (!shareText.trim()) return;
        try {
            await api.put(`/recipes/${id}/share`, { usernames: shareText });
            setMessage('Recipe shared successfully!');
            setShareText('');
            setTimeout(() => setMessage(''), 3000);
        } catch (err) {
            setMessage(err.response?.data?.message || 'Error sharing recipe');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (error || !recipe) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Oops! Recipe not found</h2>
                <p className="text-gray-600 mb-6">{error || "The recipe you are looking for doesn't exist."}</p>
                <Link to="/recipes" className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                    Back to Recipes
                </Link>
            </div>
        );
    }

    const isOwner = user && recipe.owner && (String(recipe.owner._id) === String(user._id));

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Hero Image Section */}
            <div className="relative h-96 w-full">
                <div className="absolute inset-0 bg-gray-900/30 w-full h-full z-10" />
                <img
                    key={recipe._id}
                    src={getRecipeImageUrl(recipe)}
                    alt={recipe.title}
                    className="w-full h-full object-cover"
                />
                <div className="absolute top-6 left-6 z-20">
                    <Link to="/recipes" className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md hover:bg-white/30 text-white rounded-full transition-all">
                        <ArrowLeft className="w-4 h-4" /> Back
                    </Link>
                </div>
            </div>

            <div className="max-w-4xl mx-auto -mt-32 relative z-20 px-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl shadow-xl overflow-hidden"
                >
                    <div className="p-8">
                        {/* Header */}
                        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    {recipe.tags && recipe.tags.map(tag => (
                                        <span key={tag} className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-wider rounded-full">
                                            {tag}
                                        </span>
                                    ))}
                                    <div className="flex items-center text-yellow-500 bg-yellow-50 px-2 py-1 rounded-full text-xs font-bold">
                                        <Star className="w-3 h-3 mr-1 fill-current" />
                                        {recipe.averageRating ? recipe.averageRating.toFixed(1) : "New"}
                                    </div>
                                </div>
                                <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">{recipe.title}</h1>
                                <p className="text-gray-500 text-lg leading-relaxed max-w-2xl">{recipe.description}</p>
                            </div>

                            <div className="flex gap-3">
                                <button onClick={async () => {
                                    if (!user) return window.location.href = '/login';
                                    try {
                                        const data = await toggleLike(id);
                                        setLikesCount(data.likesCount);
                                        setLiked(data.liked);
                                    } catch (e) { console.error(e); }
                                }} className={`p-3 rounded-full transition-colors ${liked ? 'bg-pink-50 text-pink-600' : 'bg-gray-100 text-gray-600'}`}>
                                    <Heart className="w-5 h-5" />
                                </button>
                                <button className="p-3 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 rounded-full transition-colors text-gray-600">
                                    <Share2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Meta Info */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-t border-b border-gray-100 mb-8">
                            <div className="flex flex-col items-center justify-center p-3 bg-gray-50 rounded-2xl">
                                <Clock className="w-5 h-5 text-indigo-500 mb-1" />
                                <span className="text-xs text-gray-400 font-medium uppercase">Cook Time</span>
                                <span className="font-semibold text-gray-900">{recipe.cookTime || "30m"}</span>
                            </div>
                            <div className="flex flex-col items-center justify-center p-3 bg-gray-50 rounded-2xl">
                                <Users className="w-5 h-5 text-pink-500 mb-1" />
                                <span className="text-xs text-gray-400 font-medium uppercase">Servings</span>
                                <span className="font-semibold text-gray-900">{recipe.servings || "2"} ppl</span>
                            </div>
                            <div className="flex flex-col items-center justify-center p-3 bg-gray-50 rounded-2xl">
                                <ChefHat className="w-5 h-5 text-emerald-500 mb-1" />
                                <span className="text-xs text-gray-400 font-medium uppercase">Author</span>
                                <span className="font-semibold text-gray-900">{recipe.owner?.username || "Chef"}</span>
                            </div>
                            <div className="flex flex-col items-center justify-center p-3 bg-gray-50 rounded-2xl">
                                <Calendar className="w-5 h-5 text-orange-500 mb-1" />
                                <span className="text-xs text-gray-400 font-medium uppercase">Date</span>
                                <span className="font-semibold text-gray-900">{new Date(recipe.createdAt).toLocaleDateString()}</span>
                                <div className="text-sm text-gray-500 mt-2">{likesCount} likes</div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b border-gray-200 mb-6">
                            <button
                                onClick={() => setActiveTab('ingredients')}
                                className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'ingredients' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                            >
                                Ingredients
                            </button>
                            <button
                                onClick={() => setActiveTab('instructions')}
                                className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'instructions' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                            >
                                Instructions
                            </button>
                            {isOwner && (
                                <button
                                    onClick={() => setActiveTab('share')}
                                    className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'share' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                                >
                                    Share
                                </button>
                            )}
                        </div>

                        {/* Content */}
                        <div className="min-h-[200px]">
                            {activeTab === 'ingredients' && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                    <ul className="space-y-3">
                                        {recipe.ingredients.map((ing, idx) => (
                                            <li key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                                                <span className="font-medium text-gray-800">{ing.item?.name || ing.item}</span>
                                                <span className="text-indigo-600 font-bold bg-white px-3 py-1 rounded-lg shadow-sm border border-gray-100">{ing.quantity}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </motion.div>
                            )}

                            {activeTab === 'instructions' && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="prose prose-indigo max-w-none text-gray-600 leading-relaxed whitespace-pre-line">
                                    {recipe.instructions}
                                </motion.div>
                            )}

                            {/* Reviews Section */}
                            <div className="mt-8">
                                <h3 className="text-lg font-semibold mb-3">Comments</h3>
                                {reviews.length === 0 && <p className="text-gray-500">No comments yet.</p>}
                                <ul className="space-y-3">
                                    {reviews.map(r => (
                                        <li key={r._id} className="p-3 bg-gray-50 rounded-lg">
                                            <div className="text-sm font-medium">{r.user?.username || 'User'}</div>
                                            <div className="text-xs text-gray-500">{new Date(r.createdAt).toLocaleString()}</div>
                                            <div className="mt-2 text-gray-700">{r.comment}</div>
                                        </li>
                                    ))}
                                </ul>

                                {user && (
                                    <div className="mt-4">
                                        <h4 className="text-sm font-medium mb-2">Leave a comment</h4>
                                        <div className="flex flex-col gap-2">
                                            <select value={newReview.rating} onChange={e => setNewReview(prev => ({ ...prev, rating: Number(e.target.value) }))} className="w-28 px-3 py-2 border rounded">
                                                {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
                                            </select>
                                            <textarea value={newReview.comment} onChange={e => setNewReview(prev => ({ ...prev, comment: e.target.value }))} className="w-full p-3 border rounded" placeholder="Share your experience..." />
                                            <div>
                                                <button onClick={async () => {
                                                    try {
                                                        await postReview({ recipeId: id, rating: newReview.rating, comment: newReview.comment });
                                                        const r = await getReviewsForRecipe(id);
                                                        setReviews(r);
                                                        setNewReview({ rating: 5, comment: '' });
                                                    } catch (e) { console.error(e); }
                                                }} className="px-4 py-2 bg-indigo-600 text-white rounded">Post Comment</button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {activeTab === 'share' && isOwner && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                    <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                                        <h4 className="font-bold text-gray-900 mb-2">Share with friends</h4>
                                        <p className="text-sm text-gray-600 mb-4">Allow other users to view your private recipe by entering their usernames below.</p>

                                        <div className="flex gap-2">
                                            <input
                                                className="flex-1 border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                                placeholder="Enter usernames (comma separated)"
                                                value={shareText}
                                                onChange={e => setShareText(e.target.value)}
                                            />
                                            <button
                                                onClick={share}
                                                className="bg-indigo-600 text-white px-6 py-2 rounded-xl hover:bg-indigo-700 font-medium transition-colors"
                                            >
                                                Share
                                            </button>
                                        </div>
                                        {message && (
                                            <div className={`mt-3 text-sm font-medium ${message.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
                                                {message}
                                            </div>
                                        )}

                                        {recipe.sharedWith && recipe.sharedWith.length > 0 && (
                                            <div className="mt-6">
                                                <h5 className="text-xs font-bold uppercase text-gray-400 mb-3">Shared With</h5>
                                                <div className="flex flex-wrap gap-2">
                                                    {recipe.sharedWith.map((uid, idx) => (
                                                        <span key={idx} className="bg-white px-3 py-1 rounded-full text-xs font-medium text-gray-600 border border-gray-200">
                                                            User ID: {String(uid).substring(0, 8)}...
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default RecipeDetails;
