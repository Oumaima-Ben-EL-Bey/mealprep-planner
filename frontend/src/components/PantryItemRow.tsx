import type {PantryItemRequest, PantryItemRowProps} from "../types/pantry.ts";
import {useState} from "react";
import PantryItemForm from "./PantryItemForm.tsx";
import Icon from "./Icon.tsx";
import {ACTION_ICONS} from "../icons.ts";

function PantryItemRow({item,onUpdate,onDelete}:PantryItemRowProps) {
   const [editing,setEditing]=useState(false);

   async function handleUpdate(request:PantryItemRequest):Promise<boolean>{
       const success = await onUpdate(item.id,request);
       if(success){
           setEditing(false);
       }
       return success;

   }
       if(editing){
           return(
               <li className={"item-row"}>
                   <PantryItemForm initialName={item.name}
                                   initialMeasure={item.measure}
                                   submitLabel={"Speichern"}
                                   onSubmit={handleUpdate}
                                   onCancel={()=>setEditing(false)}
                                   />
               </li>
           );
       }
    return (
        <li className={"item-row"}>
            <div>
                <span className={"item-name"}>{item.name}</span>
                {item.measure!==null&&<span className={"item-measure"}> · {item.measure}</span> }
            </div>
            <div className={"row-actions"}>
                <button type={"button"} className={"btn-icon has-tooltip"} data-tooltip={"Bearbeiten"}
                        aria-label={"Bearbeiten"} onClick={()=>setEditing(true)}>
                    <Icon svg={ACTION_ICONS.bearbeiten} size={20}/>
                </button>
                <button type={"button"} className={"btn-icon btn-icon-danger has-tooltip"} data-tooltip={"Löschen"}
                        aria-label={"Löschen"} onClick={()=>onDelete(item.id)}>
                    <Icon svg={ACTION_ICONS.loeschen} size={20}/>
                </button>
            </div>
        </li>
    );
}

export default PantryItemRow;