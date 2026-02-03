import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to include the auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Ingredient API calls
export const fetchIngredients = async () => {
    const response = await api.get('/ingredients');
    return response.data;
};

export const createIngredient = async (name) => {
    const response = await api.post('/ingredients', { name });
    return response.data;
};

export const getRecipes = async (params) => {
    const response = await api.get('/recipes', { params });
    return response.data;
};
export const getRecipeById = async (id) => {
    const response = await api.get(`/recipes/${id}`);
    return response.data;
};

export const toggleLike = async (id) => {
    const response = await api.put(`/recipes/${id}/like`);
    return response.data;
};

export const getReviewsForRecipe = async (recipeId) => {
    const response = await api.get(`/reviews/${recipeId}`);
    return response.data;
};

export const postReview = async ({ recipeId, rating, comment }) => {
    const response = await api.post('/reviews', { recipeId, rating, comment });
    return response.data;
};

export default api;
