import React, { useState, useEffect } from 'react';
import { fetchIngredients } from '../services/api';
import Button from './ui/Button';
import { Search, Check, Filter, UtensilsCrossed } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const IngredientSelector = ({ onSearch }) => {
    const [ingredients, setIngredients] = useState([]);
    const [selectedIngredients, setSelectedIngredients] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState('All');

    useEffect(() => {
        const loadIngredients = async () => {
            try {
                const data = await fetchIngredients();
                setIngredients(data);
            } catch (error) {
                console.error("Failed to load ingredients", error);
            } finally {
                setLoading(false);
            }
        };
        loadIngredients();
    }, []);

    const categories = ['All', ...new Set(ingredients.map(i => i.category || 'Other'))];

    const toggleIngredient = (id) => {
        setSelectedIngredients(prev =>
            prev.includes(id)
                ? prev.filter(i => i !== id)
                : [...prev, id]
        );
    };

    const filteredIngredients = ingredients.filter(ing => {
        const matchesSearch = ing.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = activeCategory === 'All' || ing.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    const handleSearchRecipes = () => {
        onSearch(selectedIngredients);
    };

    if (loading) return <div className="text-center py-10">Loading ingredients...</div>;

    return (
        <div className="bg-white rounded-2xl shadow-xl p-6 lg:p-8 border border-gray-100">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">What's in your pantry?</h2>
                <p className="text-gray-500">Select ingredients to find matching recipes</p>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-8">
                <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <input
                        type="text"
                        placeholder="Search ingredients (e.g., eggs, chicken)..."
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                {/* Category Tags (Horizontal Scroll on mobile) */}
                <div className="flex overflow-x-auto gap-2 pb-2 md:pb-0 scrollbar-hide">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeCategory === cat
                                ? 'bg-primary text-white shadow-md shadow-primary/30'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Ingredients Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-8 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
                <AnimatePresence>
                    {filteredIngredients.map((ing) => {
                        const isSelected = selectedIngredients.includes(ing._id);
                        return (
                            <motion.div
                                key={ing._id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                onClick={() => toggleIngredient(ing._id)}
                                className={`
                                    relative p-3 rounded-xl cursor-pointer border transition-all duration-200 flex items-center justify-between group
                                    ${isSelected
                                        ? 'bg-indigo-50 border-primary text-primary shadow-sm'
                                        : 'bg-white border-gray-100 hover:border-indigo-200 hover:shadow-sm'
                                    }
                                `}
                            >
                                <span className="font-medium truncate">{ing.name}</span>
                                {isSelected && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="bg-primary text-white rounded-full p-0.5"
                                    >
                                        <Check className="h-3 w-3" />
                                    </motion.div>
                                )}
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
                {filteredIngredients.length === 0 && (
                    <div className="col-span-full text-center py-8 text-gray-400">
                        No ingredients found matching your search.
                    </div>
                )}
            </div>

            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-100">
                <div className="text-gray-600">
                    <span className="font-bold text-primary">{selectedIngredients.length}</span> ingredients selected
                </div>
                <Button
                    variant="primary"
                    disabled={selectedIngredients.length === 0}
                    onClick={handleSearchRecipes}
                    className={`nav-button w-full sm:w-auto flex items-center justify-center space-x-2 ${selectedIngredients.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    <UtensilsCrossed className="h-5 w-5" />
                    <span>Find Recipes</span>
                </Button>
            </div>
        </div>
    );
};

export default IngredientSelector;
