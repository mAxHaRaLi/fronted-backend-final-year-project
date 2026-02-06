
export const getRecipeImageUrl = (recipe) => {
    const placeholder = "https://images.unsplash.com/photo-1495521821757-a1efb6729352?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";
    const BACKEND_URL = "http://localhost:5000";

    if (!recipe) {
        console.warn('❌ [getRecipeImageUrl] recipe is null/undefined');
        return placeholder;
    }

    // Direct validation and resolution - NO caching, NO memoization
    const resolveUrl = (url) => {
        if (!url || typeof url !== 'string' || url.trim().length === 0) {
            return null;
        }

        const trimmed = url.trim();

        // External URLs (Cloudinary, Unsplash, etc.)
        if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('//')) {
            console.log(`✓ [getRecipeImageUrl] ${recipe._id}: External URL -> ${trimmed}`);
            return trimmed;
        }

        // Data URLs
        if (trimmed.startsWith('data:')) {
            console.log(`✓ [getRecipeImageUrl] ${recipe._id}: Data URL`);
            return trimmed;
        }

        // Local paths
        const normalized = trimmed.replace(/\\/g, '/');
        if (normalized.includes('public') || normalized.includes('temp') || normalized.includes('uploads') || normalized.startsWith('/') || normalized.startsWith('./')) {
            let cleanPath = normalized;
            if (cleanPath.startsWith('./')) cleanPath = cleanPath.substring(1);
            if (!cleanPath.startsWith('/')) cleanPath = '/' + cleanPath;

            if (cleanPath.startsWith('/src') || cleanPath.startsWith('/assets')) {
                console.log(`✓ [getRecipeImageUrl] ${recipe._id}: Frontend asset -> ${cleanPath}`);
                return cleanPath;
            }

            const finalUrl = cleanPath.startsWith('/') 
                ? `${BACKEND_URL}${cleanPath}`
                : `${BACKEND_URL}/${cleanPath}`;
            console.log(`✓ [getRecipeImageUrl] ${recipe._id}: Backend path -> ${finalUrl}`);
            return finalUrl;
        }

        return null;
    };

    // Try imageUrl first
    if (recipe.imageUrl) {
        const resolved = resolveUrl(recipe.imageUrl);
        if (resolved) {
            console.log(`→ [getRecipeImageUrl] ${recipe._id}: Using imageUrl field`);
            // Add cache-buster timestamp for local paths (not Cloudinary/external URLs)
            if (!resolved.startsWith('http') && !resolved.startsWith('data:')) {
                return `${resolved}?t=${Date.now()}`;
            }
            return resolved;
        }
    }

    // Try media array
    if (recipe.media && Array.isArray(recipe.media) && recipe.media.length > 0) {
        for (const media of recipe.media) {
            const urlToTry = media?.url || media?.path || (typeof media === 'string' ? media : null);
            if (urlToTry) {
                const resolved = resolveUrl(urlToTry);
                if (resolved) {
                    console.log(`→ [getRecipeImageUrl] ${recipe._id}: Using media[0].url`);
                    // Add cache-buster for local paths
                    if (!resolved.startsWith('http') && !resolved.startsWith('data:')) {
                        return `${resolved}?t=${Date.now()}`;
                    }
                    return resolved;
                }
            }
        }
    }

    // Try image field (legacy)
    if (recipe.image) {
        const resolved = resolveUrl(recipe.image);
        if (resolved) {
            console.log(`→ [getRecipeImageUrl] ${recipe._id}: Using image field`);
            // Add cache-buster for local paths
            if (!resolved.startsWith('http') && !resolved.startsWith('data:')) {
                return `${resolved}?t=${Date.now()}`;
            }
            return resolved;
        }
    }

    // Fallback to placeholder
    console.log(`⚠️ [getRecipeImageUrl] ${recipe._id}: Using placeholder`);
    return placeholder;
};
