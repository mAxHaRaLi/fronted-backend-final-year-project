import React from 'react';
import { Navigate } from 'react-router-dom';

const CreateRecipe = () => {
    return <Navigate to="/add-recipe" replace />;
};

export default CreateRecipe;
