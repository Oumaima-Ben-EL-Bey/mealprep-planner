import type {MealSlotProps} from "../types/mealPlan.ts";
import Icon from "./Icon.tsx";
import {ACTION_ICONS, CATEGORY_ICONS, WEEK_PLAN_ICONS} from "../icons.ts";


function MealSlot({ entry, onClick, onRemove }: MealSlotProps) {

    if (entry === undefined) {
        return (
            <button type="button" className="slot-empty" onClick={onClick}>
                <Icon svg={WEEK_PLAN_ICONS.slotHinzufuegen} size={22}/>
                <span>Rezept wählen</span>
            </button>
        )
    }

    return (
        <div className="slot-filled">
            {CATEGORY_ICONS[entry.recipe.category] && <img className="slot-icon" src={CATEGORY_ICONS[entry.recipe.category]} alt=""/>}
            <button type="button" className="slot-title" onClick={onClick} title="Anderes Rezept wählen">
                {entry.recipe.title}
            </button>
            <button type="button" className="slot-remove" onClick={onRemove} aria-label="Eintrag entfernen" title="Entfernen">
                <Icon svg={ACTION_ICONS.loeschen} size={16}/>
            </button>
        </div>
    );
}

export default MealSlot;