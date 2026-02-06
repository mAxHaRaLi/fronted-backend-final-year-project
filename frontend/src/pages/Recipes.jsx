import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { getRecipes } from '../services/api';
import RecipeCard from '../components/RecipeCard';
import { getRecipeImageUrl } from '../utils/imageUtils';

const CATEGORIES = ["All", "Breakfast", "Lunch", "Dinner", "Dessert", "Vegetarian", "Healthy", "Quick"];

const Recipes = () => {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filters, setFilters] = useState({
        category: 'All',
        sort: 'newest',
        page: 1,
        limit: 9
    });
    const [totalPages, setTotalPages] = useState(1);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    useEffect(() => {
        const fetchRecipes = async () => {
            setLoading(true);
            try {
                // Prepare params
                const params = {
                    page: filters.page,
                    limit: filters.limit,
                    sort: filters.sort,
                    ...(searchQuery && { search: searchQuery }),
                    ...(filters.category !== 'All' && { category: filters.category })
                };

                const data = await getRecipes(params);
                setRecipes(data.recipes);
                setTotalPages(data.pages);
            } catch (error) {
                console.error("Failed to fetch recipes", error);
            } finally {
                setLoading(false);
            }
        };

        // Debounce search
        const timeoutId = setTimeout(() => {
            fetchRecipes();
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [searchQuery, filters]);

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setFilters(prev => ({ ...prev, page: 1 })); // Reset to first page
    };

    const handleCategoryChange = (category) => {
        setFilters(prev => ({ ...prev, category, page: 1 }));
    };

    const handleSortChange = (e) => {
        setFilters(prev => ({ ...prev, sort: e.target.value, page: 1 }));
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setFilters(prev => ({ ...prev, page: newPage }));
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            {/* Header / Hero Section */}
            <div className="bg-white border-b border-gray-200 pt-10 pb-8 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-10"
                    >
                        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 mb-4">
                            Discover Delicious Recipes
                        </h1>
                        <p className="text-gray-500 max-w-2xl mx-auto text-lg">
                            Explore thousands of diverse recipes, from quick weeknight meals to gourmet delights.
                        </p>
                    </motion.div>

                    {/* Search & Toolbar */}
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-2 rounded-2xl shadow-sm border border-gray-100 max-w-5xl mx-auto">

                        {/* Search Input */}
                        <div className="relative flex-1 w-full md:w-auto">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                className="block w-full pl-10 pr-3 py-3 border-none rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all placeholder-gray-400 text-gray-900"
                                placeholder="Search by title, ingredient, or tag..."
                                value={searchQuery}
                                onChange={handleSearchChange}
                            />
                        </div>

                        {/* Filters & Sort */}
                        <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                            <select
                                value={filters.sort}
                                onChange={handleSortChange}
                                className="pl-3 pr-8 py-3 bg-gray-50 border-none rounded-xl text-sm font-medium text-gray-700 focus:ring-2 focus:ring-indigo-500 cursor-pointer hover:bg-gray-100 transition-colors"
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="rating">Highest Rated</option>
                                <option value="time">Cook Time</option>
                            </select>

                            <button
                                onClick={() => setIsFilterOpen(!isFilterOpen)}
                                className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm transition-all ${isFilterOpen ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}
                            >
                                <SlidersHorizontal className="w-4 h-4" />
                                Filters
                            </button>
                        </div>
                    </div>

                    {/* Expandable Category Filter */}
                    <AnimatePresence>
                        {isFilterOpen && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden mt-4"
                            >
                                <div className="flex flex-wrap justify-center gap-2 py-4">
                                    {CATEGORIES.map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => handleCategoryChange(cat)}
                                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${filters.category === cat
                                                ? 'bg-indigo-600 text-white shadow-md transform scale-105'
                                                : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
                                                }`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Content Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                    </div>
                ) : recipes.length > 0 ? (
                    <>
                        <motion.div
                            layout
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
                        >
                            <AnimatePresence mode='wait'>
                                {recipes.map((recipe) => {
                                    console.log(`[RecipesPage] Recipe: ID=${recipe._id}, imageUrl=${recipe.imageUrl}, hasMedia=${!!recipe.media?.[0]?.url}`);
                                    return <RecipeCard key={recipe._id} recipe={recipe} />;
                                })}
                            </AnimatePresence>
                        </motion.div>

                        {/* Pagination */}
                        <div className="mt-12 flex justify-center items-center gap-4">
                            <button
                                onClick={() => handlePageChange(filters.page - 1)}
                                disabled={filters.page === 1}
                                className="p-2 rounded-full bg-white border border-gray-200 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>

                            <div className="flex items-center gap-2">
                                <span className="px-4 py-2 bg-white rounded-lg border border-gray-200 text-sm font-medium text-gray-700 shadow-sm">
                                    Page {filters.page} of {totalPages}
                                </span>
                            </div>

                            <button
                                onClick={() => handlePageChange(filters.page + 1)}
                                disabled={filters.page === totalPages}
                                className="p-2 rounded-full bg-white border border-gray-200 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="text-center py-20">
                        <div className="bg-indigo-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                            <Filter className="w-10 h-10 text-indigo-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No recipes found</h3>
                        <p className="text-gray-500">
                            Try adjusting your search or filters to find what you're looking for.
                        </p>
                        <button
                            onClick={() => { setFilters(prev => ({ ...prev, category: 'All' })); setSearchQuery('') }}
                            className="mt-6 px-6 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                        >
                            Clear all filters
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Recipes;
