import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Upload, Save, X, ChefHat, Clock, Users, ArrowRight } from 'lucide-react';
import api, { fetchIngredients, createIngredient } from '../services/api';
import { parseIngredientsFromText } from '../utils/textParser';
import { useAuth } from '../context/AuthContext';

const AddRecipe = () => {
    const navigate = useNavigate();
    const { user, loading: authLoading } = useAuth();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [availableIngredients, setAvailableIngredients] = useState([]);
    const [ingredientSearch, setIngredientSearch] = useState('');
    const [isCreatingIngredient, setIsCreatingIngredient] = useState(false);
    const [showBulkAdd, setShowBulkAdd] = useState(false);
    const [bulkText, setBulkText] = useState('');

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        servings: '',
        prepTime: '',
        cookTime: '',
        visibility: 'public',
        category: 'Lunch'  // Default
    });

    const [ingredients, setIngredients] = useState([]); // Array of { item: id, name: string, quantity: string }
    const [instructions, setInstructions] = useState(['']); // Array of strings
    const [media, setMedia] = useState([]);
    const [previewUrls, setPreviewUrls] = useState([]);

    // Check authentication and redirect if needed
    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
        }
    }, [user, authLoading, navigate]);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await fetchIngredients();
                // Normalize IDs to strings to avoid mismatched comparisons
                setAvailableIngredients(data.map(i => ({ ...i, _id: String(i._id) })));
            } catch (err) {
                console.error("Failed ingredients", err);
                setError("Failed to load ingredients");
            }
        };
        load();
    }, []);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        setMedia(prev => [...prev, ...files]);

        const newPreviews = files.map(file => URL.createObjectURL(file));
        setPreviewUrls(prev => [...prev, ...newPreviews]);
    };

    const removeFile = (index) => {
        setMedia(prev => prev.filter((_, i) => i !== index));
        setPreviewUrls(prev => prev.filter((_, i) => i !== index));
    };

    // Ingredient Logic
    const addIngredient = (ing) => {
        const id = String(ing._id);
        setIngredients(prev => {
            if (prev.find(i => i.item === id)) return prev;
            return [...prev, { item: id, name: ing.name, quantity: '' }];
        });
        setIngredientSearch('');
    };

    const handleIngredientKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault(); // Prevent form submission

            // If there's an exact match in filtered ingredients, add it
            const exactMatch = filteredIngredients.find(
                ing => ing.name.toLowerCase() === ingredientSearch.toLowerCase()
            );

            if (exactMatch) {
                addIngredient(exactMatch);
            } else if (ingredientSearch.trim() && !availableIngredients.some(ing => ing.name.toLowerCase() === ingredientSearch.toLowerCase())) {
                // If no match but we have text, try to create
                handleCreateAndAddIngredient();
            }
        }
    };

    const handleCreateAndAddIngredient = async () => {
        if (!ingredientSearch.trim()) return;
        setIsCreatingIngredient(true);
        setError('');
        try {
            const newIng = await createIngredient(ingredientSearch.trim());
            const normalized = { ...newIng, _id: String(newIng._id) };
            setAvailableIngredients(prev => [...prev, normalized]);
            addIngredient(normalized);
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || error.message || "Failed to create ingredient";
            setError(msg);
            alert(msg);
        } finally {
            setIsCreatingIngredient(false);
        }
    };

    const handleBulkAdd = async () => {
        if (!bulkText.trim()) return;

        const parsed = parseIngredientsFromText(bulkText);
        setLoading(true); // show loading state while processing

        for (const item of parsed) {
            // 1. Check if we already have it in selected
            // 2. Check if it exists in available
            // 3. Create if not exists

                try {
                    // Check available
                    let match = availableIngredients.find(ai => ai.name.toLowerCase() === item.name.toLowerCase());

                    if (!match) {
                        try {
                            match = await createIngredient(item.name);
                            match = { ...match, _id: String(match._id) };
                            setAvailableIngredients(prev => [...prev, match]);
                        } catch (err) {
                            console.warn(`Could not create ${item.name}`, err);
                        }
                    }

                    if (match) {
                        const id = String(match._id);
                        // Add to ingredients list if not already there
                        setIngredients(prev => {
                            if (prev.find(p => p.item === id)) return prev;
                            return [...prev, { item: id, name: match.name, quantity: item.quantity }];
                        });
                    }
                } catch (e) {
                    console.error("Bulk add error item", item, e);
                }
        }

        setLoading(false);
        setBulkText('');
        setShowBulkAdd(false);
    };

    const updateIngredientQuantity = (index, qty) => {
        const newIngs = [...ingredients];
        newIngs[index].quantity = qty;
        setIngredients(newIngs);
    };

    const removeIngredient = (index) => {
        setIngredients(ingredients.filter((_, i) => i !== index));
    };

    // Instruction Logic
    const addInstructionStep = () => {
        setInstructions([...instructions, '']);
    };

    const updateInstruction = (index, text) => {
        const newInst = [...instructions];
        newInst[index] = text;
        setInstructions(newInst);
    };

    const removeInstruction = (index) => {
        if (instructions.length > 1) {
            setInstructions(instructions.filter((_, i) => i !== index));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description);
            data.append('servings', formData.servings);
            data.append('prepTime', formData.prepTime);
            data.append('cookTime', formData.cookTime);
            data.append('visibility', formData.visibility);
            data.append('tags', formData.category);

            // Format ingredients
            const formattedIngredients = ingredients.map(ing => ({
                item: ing.item,
                quantity: ing.quantity
            }));
            data.append('ingredients', JSON.stringify(formattedIngredients));

            // Format instructions (join with newlines or keep as array if backend supported, currently joining for string)
            data.append('instructions', instructions.join('\n\n'));

            media.forEach(file => {
                data.append('media', file);
            });

            const res = await api.post('/recipes', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            navigate(`/recipes/${res.data._id}`);
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || error.message || 'Failed to create recipe';
            setError(msg);
            alert(msg);
        } finally {
            setLoading(false);
        }
    };

    const filteredIngredients = availableIngredients.filter(ing =>
        ing.name.toLowerCase().includes(ingredientSearch.toLowerCase()) &&
        !ingredients.find(i => i.item === String(ing._id))
    ).slice(0, 5);

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="mb-10 text-center">
                    <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 sm:text-5xl">
                        Share Your Recipe
                    </h1>
                    <p className="mt-4 text-xl text-gray-600 font-light">Inspire others with your culinary masterpiece.</p>
                </div>

                {error && (
                    <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}

                <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden border border-white/20">
                    <div className="flex border-b border-gray-100 bg-white/50">
                        {[1, 2, 3].map((num) => (
                            <div
                                key={num}
                                className={`flex-1 py-4 text-center text-sm font-medium transition-colors ${step >= num ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400'
                                    }`}
                            >
                                Step {num}: {num === 1 ? 'Basics' : num === 2 ? 'Ingredients' : 'Instructions'}
                            </div>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit} className="p-8">
                        <AnimatePresence mode='wait'>
                            {step === 1 && (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-6"
                                >
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Recipe Title</label>
                                        <input
                                            type="text"
                                            name="title"
                                            required
                                            value={formData.title}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                                            placeholder="e.g., Chicken Biryani, Pasta Alfredo"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                        <textarea
                                            name="description"
                                            required
                                            rows={4}
                                            value={formData.description}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                                            placeholder="A delicious traditional Pakistani biryani with rich spices and aroma."
                                        />
                                    </div>
                                    {/* Image upload */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Recipe Image</label>
                                        <p className="text-sm text-gray-500 mb-2">Upload a clear image (JPG, PNG). Recommended: 1200x800</p>
                                        <div className="flex items-center gap-4">
                                            <input
                                                type="file"
                                                accept="image/png, image/jpeg"
                                                onChange={handleFileChange}
                                                className="text-sm"
                                            />
                                        </div>
                                        {previewUrls.length > 0 && (
                                            <div className="flex gap-3 mt-3">
                                                {previewUrls.map((src, i) => (
                                                    <div key={i} className="relative">
                                                        <img src={src} alt={`preview-${i}`} className="w-32 h-20 object-cover rounded-lg border" />
                                                        <button type="button" onClick={() => removeFile(i)} className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow">
                                                            <X className="w-3 h-3 text-red-500" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                <Clock className="w-4 h-4 inline mr-1" /> Prep Time
                                            </label>
                                            <input
                                                type="text"
                                                name="prepTime"
                                                value={formData.prepTime}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                                placeholder="e.g. 30 minutes"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                <Clock className="w-4 h-4 inline mr-1" /> Cook Time
                                            </label>
                                            <input
                                                type="text"
                                                name="cookTime"
                                                value={formData.cookTime}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                                placeholder="e.g. 45 minutes"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                <Users className="w-4 h-4 inline mr-1" /> Serving Size
                                            </label>
                                            <input
                                                type="text"
                                                name="servings"
                                                value={formData.servings}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                                placeholder="e.g. Serves 4 people"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                            {['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Desserts'].map((cat) => (
                                                <button
                                                    key={cat}
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, category: cat })}
                                                    className={`py-3 px-4 rounded-xl text-sm font-medium transition-all duration-200 border ${formData.category === cat
                                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-600/30 transform scale-105'
                                                        : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:bg-indigo-50'
                                                        }`}
                                                >
                                                    {cat}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex justify-end pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setStep(2)}
                                            disabled={!formData.title || !formData.description}
                                            className="flex items-center bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Next Step <ArrowRight className="ml-2 w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 2 && (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-6"
                                >
                                    <div>
                                        <div className="mb-4">
                                            <h3 className="text-lg font-semibold text-gray-900">Add your custom ingredients for this recipe</h3>
                                            <p className="text-sm text-gray-500 mt-1">
                                                You can personalize your recipe by adding your own ingredients below.
                                                <br />
                                                Enter each ingredient with its quantity and unit for better accuracy.
                                            </p>
                                        </div>

                                        <div className="flex justify-end mb-2">
                                            <button
                                                type="button"
                                                onClick={() => setShowBulkAdd(!showBulkAdd)}
                                                className="text-sm text-indigo-600 font-medium hover:text-indigo-800 underline"
                                            >
                                                {showBulkAdd ? "Close Bulk Add" : "Bulk Add Ingredients"}
                                            </button>
                                        </div>

                                        {showBulkAdd && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                className="mb-6 bg-indigo-50 p-4 rounded-xl"
                                            >
                                                <label className="block text-sm font-medium text-gray-700 mb-2">Paste your ingredients list here</label>
                                                <textarea
                                                    value={bulkText}
                                                    onChange={(e) => setBulkText(e.target.value)}
                                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                                    rows={5}
                                                    placeholder={`Chicken - 1 kg\nYogurt - 1 cup\n...`}
                                                />
                                                <div className="flex justify-end mt-2">
                                                    <button
                                                        type="button"
                                                        onClick={handleBulkAdd}
                                                        disabled={loading}
                                                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition"
                                                    >
                                                        {loading ? "Processing..." : "Add All"}
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}

                                        <div className="relative mb-6">
                                            <input
                                                type="text"
                                                value={ingredientSearch}
                                                onChange={(e) => setIngredientSearch(e.target.value)}
                                                onKeyDown={handleIngredientKeyDown}
                                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                                placeholder="Search for ingredients... (Press Enter to add/create)"
                                            />
                                            {ingredientSearch && (
                                                <div className="absolute z-10 w-full bg-white mt-1 border border-gray-100 rounded-lg shadow-xl max-h-48 overflow-auto">
                                                    {filteredIngredients.map(ing => (
                                                        <button
                                                            key={ing._id}
                                                            type="button"
                                                            onClick={() => addIngredient(ing)}
                                                            className="w-full text-left px-4 py-2 hover:bg-indigo-50 text-gray-700 transition-colors flex justify-between items-center"
                                                        >
                                                            <span>{ing.name}</span>
                                                            <Plus className="w-4 h-4 text-indigo-400" />
                                                        </button>
                                                    ))}
                                                    {!availableIngredients.some(ing => ing.name.toLowerCase() === ingredientSearch.toLowerCase()) && (
                                                        <button
                                                            type="button"
                                                            onClick={handleCreateAndAddIngredient}
                                                            disabled={isCreatingIngredient}
                                                            className="w-full text-left px-4 py-2 hover:bg-green-50 text-green-700 transition-colors flex justify-between items-center font-medium border-t border-gray-100"
                                                        >
                                                            <span>Create "{ingredientSearch}"</span>
                                                            {isCreatingIngredient ? <span className="text-xs">...</span> : <Plus className="w-4 h-4" />}
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-3">
                                            {ingredients.map((ing, idx) => (
                                                <div key={ing.item} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg group">
                                                    <span className="flex-1 font-medium text-gray-700">{ing.name}</span>
                                                    <input
                                                        type="text"
                                                        value={ing.quantity}
                                                        onChange={(e) => updateIngredientQuantity(idx, e.target.value)}
                                                        className="w-32 px-3 py-1.5 rounded border border-gray-300 text-sm focus:border-indigo-500 outline-none"
                                                        placeholder="Qty (e.g. 200g)"
                                                        autoFocus
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeIngredient(idx)}
                                                        className="p-1.5 text-gray-400 hover:text-red-500 rounded transition-colors"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ))}
                                            {ingredients.length === 0 && (
                                                <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-lg text-gray-400">
                                                    <div className="mb-2">Search and add ingredients above</div>
                                                    <div className="text-sm text-gray-500">Example entries:</div>
                                                    <div className="text-sm text-gray-500">1 kg Chicken · 2 cups Basmati Rice · 3 Onions · 2 Tomatoes · 1 cup Yogurt · Spices (Salt, Red Chili, Turmeric)</div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex justify-between pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setStep(1)}
                                            className="text-gray-600 font-medium px-4 py-2 hover:text-gray-900"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setStep(3)}
                                            disabled={ingredients.length === 0}
                                            className="flex items-center bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition disabled:opacity-50"
                                        >
                                            Next Step <ArrowRight className="ml-2 w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 3 && (
                                <motion.div
                                    key="step3"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-8"
                                >
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-4">Instructions</label>
                                        <div className="space-y-4">
                                            {instructions.map((stepText, idx) => (
                                                <div key={idx} className="flex gap-4">
                                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                                                        {idx + 1}
                                                    </div>
                                                    <div className="flex-grow">
                                                        <textarea
                                                            value={stepText}
                                                            onChange={(e) => updateInstruction(idx, e.target.value)}
                                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                                            placeholder={`Step ${idx + 1} details...`}
                                                            rows={2}
                                                        />
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeInstruction(idx)}
                                                        className="text-gray-400 hover:text-red-500 self-center"
                                                        disabled={instructions.length === 1}
                                                    >
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            ))}
                                            <button
                                                type="button"
                                                onClick={addInstructionStep}
                                                className="flex items-center text-indigo-600 font-medium hover:text-indigo-700 ml-12"
                                            >
                                                <Plus className="w-4 h-4 mr-1" /> Add Step
                                            </button>
                                        </div>
                                    </div>



                                    <div className="flex justify-between pt-8 border-t border-gray-100">
                                        <button
                                            type="button"
                                            onClick={() => setStep(2)}
                                            className="text-gray-600 font-medium px-4 py-2 hover:text-gray-900"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="flex items-center bg-green-600 text-white px-8 py-3 rounded-xl hover:bg-green-700 transition shadow-lg shadow-green-600/20 disabled:opacity-70"
                                        >
                                            {loading ? 'Creating...' : (
                                                <>
                                                    <Save className="w-4 h-4 mr-2" /> Publish Recipe
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddRecipe;
