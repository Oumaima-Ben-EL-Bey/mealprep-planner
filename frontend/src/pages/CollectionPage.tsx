import {useEffect, useState} from "react";
import type {RecipeSummary} from "../types/recipe.ts";
import {getRecipes, setFavorite} from "../api/recipeApi.ts";
import RecipeCardList from "../components/RecipeCardList.tsx";
import {Link} from "react-router-dom";
import SearchBar from "../components/SearchBar.tsx";
import CategorySelect from "../components/CategorySelect.tsx";
import Icon from "../components/Icon.tsx";
import {ACTION_ICONS} from "../icons.ts";

function CollectionPage() {
    const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [term, setTerm] = useState<string>("");
    const [category, setCategory] = useState<string>("")
    const [onlyFavorites, setOnlyFavorites] = useState(false);

    function filterRecipes(): RecipeSummary[]{
        let result : RecipeSummary[] = recipes;
        if(onlyFavorites){
            result = result.filter((rec)=>rec.favorite);
        }
        if (term.trim() !== "") {
            const search = term.trim().toLowerCase();
            result = result.filter((rec) => rec.title.toLowerCase().includes(search));
        }
        if(category !== ""){
            result= result.filter((rec)=> rec.category===category);
        }
        return result;
    }
    useEffect(() => {
        async function loadRecipes() {
            try {
                const data = await getRecipes();
                setRecipes(data);
            } catch {
                setError("Rezepte konnten nicht geladen werden");
            } finally {
                setIsLoading(false);
            }
        }

        loadRecipes();
    }, []);


    async function handleFavoriteToggle(recipe: RecipeSummary) {
        if (recipe.id === null) return;
        try {
            const updated = await setFavorite(recipe.id, !recipe.favorite);
            setRecipes((current) => current.map((rec) => rec.id === updated.id ? updated : rec));
        } catch {
            setError("Der Favorit konnte nicht gespeichert werden.");
        }
    }


    return (
        <div>
            <div className="page-header page-header-spread">
                <h1>Meine Rezepte</h1>
                <Link to="/recipes/new" className="btn"><Icon svg={ACTION_ICONS.rezeptErstellen} size={18}/>Rezept erstellen</Link>
            </div>
            <p className="hint">Deine gespeicherten und selbst angelegten Rezepte.</p>

            <div className="toolbar">
                <SearchBar onSearch={setTerm}/>
                <button type="button"
                        className={onlyFavorites ? "chip chip-favorite active" : "chip chip-favorite"}
                        aria-pressed={onlyFavorites}
                        onClick={() => setOnlyFavorites((current) => !current)}>
                    ★ Nur Favoriten
                </button>
            </div>
            <CategorySelect value={category} onChange={setCategory}/>

            {/* loading zeigen */}
            {isLoading && <p className="status">Deine Rezepte werden geladen …</p>}
            {error && <p className="alert-error">{error}</p>}

            {/*wenn keine rezepte und wenn es nicht läd keine rezepte anzeigen */}
            {!isLoading && recipes.length === 0 && !error && (
                <p className="empty-state">Du hast noch keine Rezepte. Speichere eins unter Entdecken oder lege ein eigenes an.</p>)}

            {!isLoading && recipes.length > 0 && (
                <RecipeCardList recipes={filterRecipes()} onToggleFavorite={handleFavoriteToggle}/>
            )}

        </div>
    );
}

export default CollectionPage;