import React from 'react';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, ChefHat } from 'lucide-react';
import IngredientSelector from '../components/IngredientSelector';

const Home = () => {
    const navigate = useNavigate();

    const handleIngredientSearch = (selectedIds) => {
        // Navigate to recipes page with ingredients in query
        const ids = selectedIds.join(',');
        navigate(`/recipes?ingredients=${ids}`);
    };

    return (
        <div className="space-y-20">
            {/* Hero Section */}
            <section className="relative overflow-hidden pt-10 pb-20 lg:pt-20 lg:pb-28">
                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-y-16 lg:grid-cols-2 lg:gap-x-16 lg:items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6 }}
                            className="text-center lg:text-left"
                        >
                            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
                                <span className="block">Cook Smarter with</span>
                                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary to-indigo-600">
                                    What You Have
                                </span>
                            </h1>
                            <p className="mt-6 text-lg text-gray-600 max-w-2xl mx-auto lg:mx-0">
                                Turn your available ingredients into delicious meals. Don't let food go to waste—discover recipes tailored to your pantry.
                            </p>
                            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                                <a href="#ingredient-selector">
                                    <Button variant="primary" className="w-full sm:w-auto flex items-center justify-center">
                                        Find Recipes <Search className="ml-2 h-5 w-5" />
                                    </Button>
                                </a>
                                <Link to="/register">
                                    <Button variant="secondary" className="w-full sm:w-auto flex items-center justify-center">
                                        Share Your Recipes <ArrowRight className="ml-2 h-5 w-5" />
                                    </Button>
                                </Link>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="relative mx-auto w-full max-w-lg lg:max-w-none"
                        >
                            <div className="relative rounded-2xl bg-gradient-to-br from-indigo-50 to-primary/10 p-8 shadow-xl ring-1 ring-gray-900/10">
                                {/* Placeholder for a nice food image or illustration */}
                                <div className="aspect-w-16 aspect-h-9 rounded-lg overflow-hidden bg-white flex items-center justify-center text-primary/20 h-64">
                                    <ChefHat className="h-32 w-32" />
                                </div>
                                <div className="absolute -top-6 -right-6 h-24 w-24 rounded-full bg-gradient-to-br from-secondary to-green-400 opacity-20 blur-2xl"></div>
                                <div className="absolute -bottom-6 -left-6 h-32 w-32 rounded-full bg-gradient-to-br from-primary to-indigo-600 opacity-20 blur-2xl"></div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Ingredient Selector Section */}
            <section id="ingredient-selector" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
                <IngredientSelector onSearch={handleIngredientSearch} />
            </section>

            {/* Features Section placeholder */}
            <section className="bg-white py-16 rounded-3xl shadow-sm border border-gray-100">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-base font-semibold uppercase tracking-wide text-primary">Features</h2>
                    <p className="mt-2 text-3xl font-extrabold text-gray-900">Why use Recipe Maker?</p>
                    <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
                        <div className="p-6 rounded-xl bg-gray-50 hover:bg-white hover:shadow-md transition-all">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-primary">
                                <Search className="h-6 w-6" />
                            </div>
                            <h3 className="mt-4 text-lg font-medium text-gray-900">Ingredient Search</h3>
                            <p className="mt-2 text-base text-gray-500">Input your ingredients and get matching recipes instantly.</p>
                        </div>
                        <div className="p-6 rounded-xl bg-gray-50 hover:bg-white hover:shadow-md transition-all">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-primary">
                                <ArrowRight className="h-6 w-6" />
                            </div>
                            <h3 className="mt-4 text-lg font-medium text-gray-900">Waste Reduction</h3>
                            <p className="mt-2 text-base text-gray-500">Save food and money by using what you already have at home.</p>
                        </div>
                        <div className="p-6 rounded-xl bg-gray-50 hover:bg-white hover:shadow-md transition-all">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-primary">
                                <ChefHat className="h-6 w-6" />
                            </div>
                            <h3 className="mt-4 text-lg font-medium text-gray-900">Community</h3>
                            <p className="mt-2 text-base text-gray-500">Share your own creations and rate others' recipes.</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
