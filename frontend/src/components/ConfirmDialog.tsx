import Icon from "./Icon.tsx";
import {ACTION_ICONS} from "../icons.ts";

interface ConfirmDialogProps {
    title: string;
    message: string;
    onCancel: () => void;
    onConfirm: () => void;
    confirmLabel?: string;
}

function ConfirmDialog({ title, message, onCancel, onConfirm, confirmLabel = "Löschen" }: ConfirmDialogProps) {
    return (
        <div className="confirm-dialog-overlay">
            <div className="confirm-dialog" role="alertdialog" aria-labelledby="confirm-dialog-title">
                <span className="confirm-dialog-icon"><Icon svg={ACTION_ICONS.loeschen} size={26}/></span>
                <h2 id="confirm-dialog-title">{title}</h2>
                <p>{message}</p>

                <div className="confirm-dialog-actions">
                    <button className="btn btn-secondary" onClick={onCancel}>
                        Abbrechen
                    </button>

                    <button className="btn btn-danger" onClick={onConfirm}>
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmDialog;