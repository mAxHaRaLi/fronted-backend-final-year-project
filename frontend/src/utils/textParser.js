export const parseIngredientsFromText = (text) => {
    // Basic parser for "Ingredient Name - Quantity" or "Ingredient Name – Quantity"
    // Also handles line breaks

    // Normalize dashes
    const normalized = text.replace(/–/g, '-');
    const lines = normalized.split(/\n|,/).map(l => l.trim()).filter(l => l);

    const parsed = [];

    lines.forEach(line => {
        // Try to split by last dash or space if dash not present, simple heuristic
        // This is complex because "Chicken - 1 kg" vs "1 kg Chicken"
        // Let's assume the user format in the prompt: "Chicken – 1 kg"

        let name = '';
        let quantity = '';

        if (line.includes('-')) {
            const parts = line.split('-');
            if (parts.length >= 2) {
                // assume last part is quantity
                quantity = parts.pop().trim();
                name = parts.join('-').trim();
            }
        } else {
            // fallback: check if starts or ends with number
            // very naive
            name = line;
        }

        if (name) {
            parsed.push({ name, quantity });
        }
    });

    return parsed;
};
