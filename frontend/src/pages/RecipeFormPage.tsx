import {Link, useNavigate, useParams} from "react-router-dom";
import {useEffect, useState} from "react";
import type {RecipeRequest} from "../types/recipe.ts";
import {createRecipe, getRecipeById, updateRecipe} from "../api/recipeApi.ts";
import {CATEGORY_LABELS} from "../labels.ts";

function RecipeFormPage() {



    const [recipe, setRecipe] = useState<RecipeRequest>({
        title: "",
        category: "",
        region: null,
        instructions: "",
        imageUrl: null,
        ingredients: []
    })


    const { id } = useParams();
    const isEditMode = Boolean(id);
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!isEditMode || !id) return;

        async function loadRecipe() {
            try {
                const data = await getRecipeById(Number(id));
                setRecipe(data);
            } catch {
                setError("Rezept konnte nicht geladen werden.");
            }
        }

        loadRecipe();
    }, [id, isEditMode]);


    function handleTextChange(
        field: "title" | "category" | "region" | "instructions" | "imageUrl",
        value: string
    ) {
        setRecipe({
            ...recipe,
            [field]: value
        });
    }

    function addIngredient() {
        setRecipe({
            ...recipe,
            ingredients: [
                ...recipe.ingredients,
                { name: "", measure: "" }
            ]
        });
    }

    function handleIngredientChange(
        index: number,
        field: "name" | "measure",
        value: string
    ) {
        const updatedIngredients = [...recipe.ingredients];

        updatedIngredients[index] = {
            ...updatedIngredients[index],
            [field]: value
        };

        setRecipe({
            ...recipe,
            ingredients: updatedIngredients
        });
    }

    function removeIngredient(index: number) {
        setRecipe({
            ...recipe,
            ingredients: recipe.ingredients.filter((_, i) => i !== index)
        });
    }

    async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        if (
            recipe.ingredients.length === 0 ||
            recipe.ingredients.some(
                ingredient => !ingredient.name.trim() || !ingredient.measure.trim()
            )
        ) {
            setError("Bitte füge mindestens eine vollständige Zutat hinzu.");
            return;
        }


        setError(null);
        setIsSaving(true);

        try {
            const cleanedRecipe: RecipeRequest = {
                ...recipe,
                region: recipe.region?.trim() || null,
                imageUrl: recipe.imageUrl?.trim() || null
            };

            if (isEditMode && id) {
                await updateRecipe(Number(id), cleanedRecipe);
            } else {
                await createRecipe(cleanedRecipe);
            }

            //anpassung das wenn wir im edit sind kommen wir danach wieder zu dem rezept was wir edditiert haben
            if (isEditMode) {
                navigate(`/recipes/${id}`)
            } else {
                navigate('/recipes')
            }
        } catch {
            setError(
                isEditMode
                    ? "Rezept konnte nicht aktualisiert werden."
                    : "Rezept konnte nicht gespeichert werden."
            );
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <div className="recipe-form-page">
            <Link to="/recipes" className="back-link">
                ← Zurück zur Sammlung
            </Link>
            <h1>{isEditMode ? "Rezept bearbeiten" : "Neues Rezept erstellen"}</h1>

            <form className="recipe-form" onSubmit={handleSubmit}>

                {error && <p className="alert-error">{error}</p>}
            <label className="form-field">
                Rezeptname
                <input
                    type="text"
                    value={recipe.title}
                    onChange={(e) => handleTextChange(
                        "title", e.target.value)}
                    required
                    placeholder={"z. B. Gemüse Pfanne"}
                />
            </label>

            <label className="form-field">
                Kategorie
                <select
                    value={recipe.category}
                    onChange={(e) => handleTextChange("category", e.target.value)}
                    required
                >
                    <option value="">Kategorie auswählen</option>
                    {/* Dieselben Kategorien und Namen wie überall in der App */}
                    {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                    ))}
                </select>
            </label>

            <label className="form-field">
                Region / Herkunft
                <input
                    type="text"
                    value={recipe.region ?? ""}
                    onChange={(e) => handleTextChange("region", e.target.value)}
                    placeholder="z. B. Italien"
                />
            </label>


            <label className="form-field">
                Bild-URL (optional)
                <input
                    type="url"
                    value={recipe.imageUrl ?? ""}
                    onChange={(e) => handleTextChange("imageUrl", e.target.value)}
                    placeholder="https://..."
                />
            </label>

            <label className="form-field">
                Zubereitung
                <textarea
                    value={recipe.instructions}
                    onChange={(e) => handleTextChange("instructions", e.target.value)}
                    rows={6}
                    placeholder="Beschreibe die einzelnen Zubereitungsschritte..."
                    required
                />
            </label>

            <div className="form-field">
                Zutaten
            {recipe.ingredients.map((ingredient, index) => (
                <div key={index} className="ingredient-row">
                    <input
                        type="text"
                        placeholder="Zutat"
                        value={ingredient.name}
                        onChange={(e) => handleIngredientChange(index, "name", e.target.value)}
                    />

                    <input
                        type="text"
                        placeholder="Menge"
                        value={ingredient.measure}
                        onChange={(e) => handleIngredientChange(index, "measure", e.target.value)}
                    />
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => removeIngredient(index)}
                    >
                        Entfernen
                    </button>


                </div>
            ))}
            <button type="button" className="btn btn-secondary btn-add" onClick={addIngredient}>
                + Zutat hinzufügen
            </button>
            </div>

                <button type="submit" className="btn" disabled={isSaving}>
                    {isSaving ? "Speichert..." : "Rezept speichern"}
                </button>
            </form>
        </div>
    );
}

export default RecipeFormPage;