import {Link, NavLink, useLocation} from "react-router-dom";
import Icon from "./Icon.tsx";
import {LOGO_NAVBAR, NAV_ICONS} from "../icons.ts";

function NavBar() {
    // Externe Rezepte kommen von Entdecken, deshalb dort hervorheben und nicht bei Meine Rezepte
    const isExternal = useLocation().pathname.startsWith("/recipes/external");
    return (

            <nav className="navbar">
                <Link to={"/"} className="brand">
                    <img src={LOGO_NAVBAR} alt="MahlZeit: Planen. Kochen. Einkaufen."/>
                </Link>
                <NavLink to={"/"} className={({isActive}) => isActive || isExternal ? "active" : undefined}><Icon svg={NAV_ICONS.entdecken}/>Entdecken</NavLink>
                <NavLink to={"/recipes"} className={({isActive}) => isActive && !isExternal ? "active" : undefined}><Icon svg={NAV_ICONS.meineRezepte}/>Meine Rezepte</NavLink>
                <NavLink to={"/plan"}><Icon svg={NAV_ICONS.wochenplan}/>Wochenplan</NavLink>
                <NavLink to={"/shopping-list"}><Icon svg={NAV_ICONS.einkaufsliste}/>Einkaufsliste</NavLink>
                <NavLink to={"/pantry"}><Icon svg={NAV_ICONS.vorrat}/>Vorrat</NavLink>
            </nav>

    );
}

export default NavBar;