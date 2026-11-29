import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import type { RecipeDetail } from '../types/recipe'
import { saveExternalRecipe } from '../api/recipeApi'
import Icon from './Icon'
import { ACTION_ICONS } from '../icons'

type RecipeActionsProps = {
    recipe: RecipeDetail
    onDelete: () => void
    onSaved: (recipe: RecipeDetail) => void
}

function RecipeActions({ recipe, onDelete, onSaved }: RecipeActionsProps) {
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState<string | null>(null)
    const navigate = useNavigate()

    async function handleSave() {
        if (!recipe.externalId) return

        setSaving(true)
        setMessage(null)

        try {
            const savedRecipe = await saveExternalRecipe(recipe.externalId)
            onSaved(savedRecipe)
            setMessage('Rezept wurde erfolgreich gespeichert.')
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 409) {
                setMessage('Dieses Rezept ist bereits in deiner Sammlung.')
            } else {
                setMessage('Das Rezept konnte nicht gespeichert werden.')
            }
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="detail-actions">
            {recipe.id === null && (
                <button type="button" className="btn" onClick={handleSave} disabled={saving}>
                    <Icon svg={ACTION_ICONS.speichern} size={18}/>
                    {saving ? 'Wird gespeichert …' : 'In meiner Sammlung speichern'}
                </button>
            )}

            {recipe.id !== null && recipe.externalId !== null && (
                <span className="saved-badge">
                    <Icon svg={ACTION_ICONS.gespeichert} size={16}/>
                    In deiner Sammlung
                </span>
            )}

            {recipe.id !== null && recipe.externalId === null && (
                <button type="button" className="btn-icon has-tooltip" data-tooltip="Bearbeiten"
                        aria-label="Rezept bearbeiten" onClick={() => navigate(`/recipes/${recipe.id}/edit`)}>
                    <Icon svg={ACTION_ICONS.bearbeiten} size={20}/>
                </button>
            )}

            {recipe.id !== null && (
                <button type="button" className="btn-icon btn-icon-danger has-tooltip" data-tooltip="Löschen"
                        aria-label="Rezept löschen" onClick={onDelete}>
                    <Icon svg={ACTION_ICONS.loeschen} size={20}/>
                </button>
            )}

            {message && <p className="status" role="status">{message}</p>}
        </div>
    )
}

export default RecipeActions