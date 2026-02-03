import api from './api';

const admin = {
  login: (password) => api.post('/admin/login', { password }),
  stats: () => api.get('/admin/stats'),
  // Recipes - backend provides /recipes/admin/all and approve/reject on /recipes/:id
  getAllRecipesAdmin: (params) => api.get('/recipes/admin/all', { params }),
  getPendingRecipes: (params) => api.get('/recipes/admin/pending', { params }),
  approveRecipe: (id) => api.put(`/recipes/${id}/approve`),
  rejectRecipe: (id, body) => api.put(`/recipes/${id}/reject`, body),
  deleteRecipe: (id) => api.delete(`/recipes/${id}`),
  getRecipeById: (id) => api.get(`/recipes/${id}`),
  users: () => api.get('/admin/users'),
  blockUser: (id) => api.put(`/admin/users/block/${id}`),
  unblockUser: (id) => api.put(`/admin/users/unblock/${id}`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  comments: () => api.get('/admin/comments'),
  deleteComment: (id) => api.delete(`/admin/comments/${id}`),
  categories: () => api.get('/admin/categories'),
  createCategory: (data) => api.post('/admin/categories', data),
  updateCategory: (id, data) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),
  media: () => api.get('/admin/media'),
  deleteMedia: (id) => api.delete(`/admin/media/${id}`),
};

export default admin;
