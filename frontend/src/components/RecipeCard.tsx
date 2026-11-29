import type {RecipeSummary} from "../types/recipe.ts";
import {categoryLabel, regionLabel} from "../labels.ts";
import {Link} from "react-router-dom";
import Icon from "./Icon.tsx";
import {ACTION_ICONS, ALL_CATEGORIES_ICON, CATEGORY_ICONS, UI_ICONS} from "../icons.ts";

interface RecipeCardProps {
    recipe: RecipeSummary,
    onToggleFavorite?: (recipe: RecipeSummary) => void
}

function RecipeCard({recipe, onToggleFavorite}: RecipeCardProps) {
    function getPath(): string {
        if (recipe.id !== null) {
            return `/recipes/${recipe.id}`;

        }
        return `/recipes/external/${recipe.externalId}`
    }

    return (
        <Link to={getPath()} className="recipe-card">
            {recipe.id !== null && onToggleFavorite && (
                <button type="button"
                        className={recipe.favorite ? "favorite-btn active" : "favorite-btn"}
                        aria-label={recipe.favorite ? "Aus den Favoriten entfernen" : "Als Favorit markieren"}
                        onClick={(event) => {
                            event.preventDefault();
                            onToggleFavorite(recipe);
                        }}>
                    <Icon svg={recipe.favorite ? ACTION_ICONS.favoritAn : ACTION_ICONS.favoritAus} size={20}/>
                </button>
            )}
            {/* Eigene Rezepte ohne Bild bekommen das Kategorie-Symbol, damit alle Karten gleich aussehen */}
            {recipe.imageUrl ? (
                <div className="recipe-card-image">
                    <img src={recipe.imageUrl} alt={recipe.title}/>
                </div>
            ) : (
                <div className="recipe-card-image recipe-card-placeholder">
                    <img src={CATEGORY_ICONS[recipe.category] ?? ALL_CATEGORIES_ICON} alt=""/>
                </div>
            )}
            <div className="recipe-card-body">
                <h4>{recipe.title}</h4>
                <div className="card-meta">
                    <span className="badge">
                        {CATEGORY_ICONS[recipe.category] && <img src={CATEGORY_ICONS[recipe.category]} alt=""/>}
                        {categoryLabel(recipe.category)}
                    </span>
                    {recipe.region !== null && (
                        <span className="region"><Icon svg={UI_ICONS.region}
                                                       size={16}/>{regionLabel(recipe.region)}</span>
                    )}
                </div>
            </div>
        </Link>
    );
}

export default RecipeCard;