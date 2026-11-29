import type {RecipePickerProps} from "../types/mealPlan.ts";
import {useEffect, useState} from "react";
import type {RecipeSummary} from "../types/recipe.ts";
import {getRecipes} from "../api/recipeApi.ts";
import {categoryLabel} from "../labels.ts";
import {ALL_CATEGORIES_ICON, CATEGORY_ICONS} from "../icons.ts";

function RecipePicker({onSelect, onCancel}: RecipePickerProps) {
    const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        getRecipes().then(setRecipes).catch(() => setError(true)).finally(() => setLoading(false));

    }, []);


    return (
        <div className="modal-backdrop" onClick={onCancel}>
            <div className="modal" onClick={(event) => event.stopPropagation()}>
                <div className="modal-header">
                    <h2>Rezept auswählen</h2>
                    <button type="button" className="btn-icon" onClick={onCancel} aria-label="Schließen" title="Schließen">✕</button>
                </div>
                {loading && <p className="status">Rezepte werden geladen...</p>}
                {error && <p className="alert-error">Rezepte können nicht geladen werden.</p>}
                {!loading && !error && recipes.length === 0 && (
                    <p className="status">Du hast noch keine gespeicherten Rezepte.</p>
                )}
                <ul className="picker-list">
                    {recipes.map((recipe) => {
                        const id = recipe.id;
                        if (id === null) return null;
                        return (
                            <li key={id}>
                                <button type="button" className="picker-item" onClick={() => onSelect(id)}>
                                    {recipe.imageUrl
                                        ? <img className="picker-thumb" src={recipe.imageUrl} alt=""/>
                                        : <span className="picker-thumb picker-thumb-placeholder">
                                            <img src={CATEGORY_ICONS[recipe.category] ?? ALL_CATEGORIES_ICON} alt=""/>
                                        </span>}
                                    <span className="picker-title">{recipe.title}</span>
                                    <span className="badge">{categoryLabel(recipe.category)}</span>
                                </button>
                            </li>
                        )
                    })}
                </ul>

            </div>
        </div>
    );
}

export default RecipePicker;