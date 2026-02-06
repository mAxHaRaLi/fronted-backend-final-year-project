import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Clock, Star, Users, ChefHat } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toggleLike } from '../services/api';

import { getRecipeImageUrl } from '../utils/imageUtils';

const RecipeCard = ({ recipe }) => {
    const { user } = useAuth();
    const [liked, setLiked] = useState(false);
    const [likesCount, setLikesCount] = useState((recipe.likes && recipe.likes.length) || 0);
    const [imageUrl, setImageUrl] = useState('');

    // Sync imageUrl whenever recipe changes
    useEffect(() => {
        const url = getRecipeImageUrl(recipe);
        setImageUrl(url);
        console.log(`[RecipeCard] ${recipe._id}: Setting imageUrl to ${url}`);
    }, [recipe._id, recipe.imageUrl, recipe.media]);

    // Sync like status whenever recipe or user changes
    useEffect(() => {
        const id = user && user._id;
        const isLiked = id && recipe.likes && recipe.likes.map(l => String(l)).includes(String(id));
        setLiked(!!isLiked);
        setLikesCount((recipe.likes && recipe.likes.length) || 0);
    }, [recipe._id, recipe.likes, user?._id]);

    const handleLike = useCallback(async (e) => {
        e.preventDefault();
        if (!user) return window.location.href = '/login';
        try {
            const data = await toggleLike(recipe._id);
            setLikesCount(data.likesCount);
            setLiked(data.liked);
        } catch (err) {
            console.error(err);
        }
    }, [user, recipe._id]);

    // Force image to reload if URL changes
    const handleImageError = useCallback(() => {
        console.warn(`[RecipeCard] Image failed to load: ${imageUrl}`);
    }, [imageUrl]);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            whileHover={{ y: -5, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
            className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden border border-gray-100 dark:border-gray-700 flex flex-col h-full"
        >
            <Link to={`/recipes/${recipe._id}`} className="block relative h-48 overflow-hidden bg-gray-100">
                {imageUrl && (
                    <img
                        src={imageUrl}
                        alt={recipe.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        onError={handleImageError}
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
                    <span className="text-white text-sm font-medium">View Details</span>
                </div>
                {recipe.tags && recipe.tags.length > 0 && (
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                        <span className="bg-white/90 backdrop-blur-sm text-indigo-600 text-xs font-bold px-2 py-1 rounded-full shadow-sm">
                            {recipe.tags[0]}
                        </span>
                    </div>
                )}
            </Link>

            <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1 group-hover:text-indigo-600 transition-colors">
                        {recipe.title}
                    </h3>
                    <div className="flex items-center text-yellow-500 text-xs font-bold bg-yellow-50 px-2 py-1 rounded-full">
                        <Star className="w-3 h-3 mr-1 fill-current" />
                        {recipe.averageRating ? recipe.averageRating.toFixed(1) : "New"}
                    </div>
                </div>

                <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-4 flex-1">
                    {recipe.description}
                </p>

                <div className="grid grid-cols-2 gap-2 mt-auto">
                    <div className="flex items-center gap-3 text-gray-500 text-xs">
                        <button onClick={handleLike} className={`flex items-center gap-1 px-2 py-1 rounded-full ${liked ? 'bg-pink-50 text-pink-600' : 'bg-gray-50'}`}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 18.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                            </svg>
                            <span className="text-xs font-semibold">{likesCount}</span>
                        </button>
                    </div>
                    <div className="flex items-center text-gray-500 text-xs">
                        <Clock className="w-3.5 h-3.5 mr-1.5 text-indigo-500" />
                        {recipe.cookTime || "30m"}
                    </div>
                    <div className="flex items-center text-gray-500 text-xs">
                        <Users className="w-3.5 h-3.5 mr-1.5 text-pink-500" />
                        {recipe.servings || "2"} serves
                    </div>
                    <div className="flex items-center text-gray-500 text-xs col-span-2 mt-2 pt-2 border-t border-gray-100">
                        <ChefHat className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
                        By <span className="font-medium ml-1 text-gray-700">{recipe.owner?.username || "Chef"}</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default RecipeCard;
