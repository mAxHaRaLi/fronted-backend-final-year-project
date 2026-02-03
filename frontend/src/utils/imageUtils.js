
export const getRecipeImageUrl = (recipe) => {
    // Premium placeholder image from Unsplash
    const placeholder = "https://images.unsplash.com/photo-1495521821757-a1efb6729352?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";
    const BACKEND_URL = "http://localhost:5000";

    /**
     * Helper to process a single url string.
     * Handles Cloudinary URLs, local paths, and fallback.
     */
    const resolveUrl = (url) => {
        if (!url || typeof url !== 'string') return null;

        const trimmedUrl = url.trim();

        // 1. Full external URLs (Cloudinary, etc.)
        if (trimmedUrl.startsWith('http') || trimmedUrl.startsWith('//')) {
            return trimmedUrl;
        }

        // 2. Local paths (start with /public or public)
        if (trimmedUrl.startsWith('/public') || trimmedUrl.startsWith('public') || trimmedUrl.includes('temp')) {
            // Clean the path
            const cleanPath = trimmedUrl.startsWith('/') ? trimmedUrl : `/${trimmedUrl}`;
            // Normalize slashes for Windows/Unix compatibility
            const normalizedPath = cleanPath.replace(/\\/g, '/');
            return `${BACKEND_URL}${normalizedPath}`;
        }

        return null;
    };

    // 1. Try common primary fields in order of likelihood
    // - `image` (backend uses `image`)
    // - `imageUrl` (older frontend naming)
    // - `images` (array of strings)
    // - `media` (array of objects with `.url` or `.path`)

    const candidates = [];
    if (recipe?.image) candidates.push(recipe.image);
    if (recipe?.imageUrl) candidates.push(recipe.imageUrl);
    if (recipe?.images && Array.isArray(recipe.images)) candidates.push(...recipe.images);
    if (recipe?.media && Array.isArray(recipe.media)) {
        for (const m of recipe.media) {
            if (!m) continue;
            if (typeof m === 'string') candidates.push(m);
            else if (m.url) candidates.push(m.url);
            else if (m.path) candidates.push(m.path);
        }
    }

    for (const c of candidates) {
        const resolved = resolveUrl(c);
        if (resolved) return resolved;
    }

    // Last fallback
    return placeholder;
};
