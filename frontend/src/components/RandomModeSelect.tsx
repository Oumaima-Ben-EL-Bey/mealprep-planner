import type {RandomMode} from "../types/recipe.ts";
import {RANDOM_MODE_LABELS} from "../labels.ts";
import Icon from "./Icon.tsx";
import {RANDOM_MODE_ICONS} from "../icons.ts";

interface RandomModeSelectProps {
    value: RandomMode,
    onChange: (mode: RandomMode) => void
}

const MODES: RandomMode[] = ["ADVENTURE", "CATEGORY", "PANTRY"];

// Nur eine Auswahl wie Radio-Knöpfe, gewürfelt wird erst mit dem Knopf daneben
function RandomModeSelect({value, onChange}: RandomModeSelectProps) {
    return (
        <div className="mode-select" role="radiogroup" aria-label="Modus für das Überraschungsgericht">
            {MODES.map((mode) => (
                <button key={mode}
                        type="button"
                        role="radio"
                        aria-checked={mode === value}
                        className={mode === value ? "mode-option selected" : "mode-option"}
                        data-tooltip={RANDOM_MODE_LABELS[mode].hint}
                        onClick={() => onChange(mode)}>
                    <Icon svg={RANDOM_MODE_ICONS[mode]} size={16}/>
                    {RANDOM_MODE_LABELS[mode].label}
                </button>
            ))}
        </div>
    );
}

export default RandomModeSelect;
