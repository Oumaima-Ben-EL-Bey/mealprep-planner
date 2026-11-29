import WeekGrid from "../components/WeekGrid.tsx";
import {useEffect, useState} from "react";
import type {DayOfWeek, MealPlanEntry, MealType, SelectedSlot} from "../types/mealPlan.ts";
import {assignRecipe, clearPlan, getPlan, removeEntry} from "../api/mealPlanApi.ts";
import RecipePicker from "../components/RecipePicker.tsx";
import ConfirmDialog from "../components/ConfirmDialog.tsx";
import Icon from "../components/Icon.tsx";
import {WEEK_PLAN_ICONS} from "../icons.ts";

function WeekPlanPage() {
    const [entries, setEntries] = useState<MealPlanEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string|null>(null);
    const [selectedSlot, setSelectedSlot] = useState<SelectedSlot|null>(null);
    const [showClearDialog, setShowClearDialog] = useState(false);

    async function loadPlan() {
        try {
            const plan = await getPlan();
            setEntries(plan);
            setError(null);
        } catch {
            setError("Der Wochenplan konnte nicht geladen werden.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadPlan();
    }, []);

    function handleSlotClick(day:DayOfWeek, mealType: MealType){
        setSelectedSlot({day, mealType});
    }

    async function handleSelect(recipeId: number){
        if(selectedSlot === null) return;
        try{
            await assignRecipe(selectedSlot.day, selectedSlot.mealType, recipeId);
            setSelectedSlot(null);
            await loadPlan();
        }catch{
            setError("Das Rezept konnte nicht eingeplant werden.");
        }
    }

    async function handleRemove(day: DayOfWeek, mealType:MealType){
        try{
            await removeEntry(day,mealType);
            await loadPlan();
        }catch{
            setError("Der Eintrag konnte nicht entfernt werden.");
        }
    }

    async function handleClear(){
        setShowClearDialog(false);
        try{
            await clearPlan();
            await loadPlan();
        } catch {
            setError("Der Wochenplan konnte nicht geleert werden.");
        }
    }


    return (
        <div className="week-plan">
            <div className="page-header page-header-spread">
                <h1>Wochenplan</h1>
                <button type="button" className="btn btn-warm" onClick={() => setShowClearDialog(true)}
                        disabled={loading || entries.length === 0}>
                    <Icon svg={WEEK_PLAN_ICONS.planLeeren} size={18}/>
                    Wochenplan leeren
                </button>
            </div>

            {error !== null && <p className="alert-error">{error}</p>}
            {loading && <p className="status">Wochenplan wird geladen...</p>}

            {!loading && (
                <div className="week-grid-wrapper">
                    <WeekGrid entries={entries} onSlotClick={handleSlotClick} onRemove={handleRemove}/>
                </div>
            )}

            {showClearDialog && (
                <ConfirmDialog
                    title="Wochenplan leeren?"
                    message="Alle eingeplanten Mahlzeiten werden entfernt. Die Rezepte bleiben in deiner Sammlung."
                    onCancel={() => setShowClearDialog(false)}
                    onConfirm={handleClear}
                    confirmLabel="Leeren"
                />
            )}

            {selectedSlot !== null && (
                <RecipePicker onSelect={handleSelect} onCancel={() => setSelectedSlot(null)}/>
            )}
        </div>
    );
}

export default WeekPlanPage;