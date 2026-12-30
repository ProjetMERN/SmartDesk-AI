import {
  NavLink,
  useNavigate
} from "react-router-dom";
import { useTheme } from "../context/ThemeContext.jsx";
import {
  useDispatch,
  useSelector
} from "react-redux";

import {
  logout
} from "../redux/authSlice.js";

export default function Navbar() {

  const user = useSelector(
    state => state.auth.user
  );

  const dispatch = useDispatch();

  const navigate = useNavigate();

  const handleLogout = () => {

    dispatch(logout());

    navigate("/login");
  };
  const { dark, toggleTheme } = useTheme();
  return (

    <header className="navbar">

      <div className="brand">

        SmartDesk AI

      </div>

      <nav>
        <NavLink to="/tickets">Incidents</NavLink>

        <NavLink to="/assets">Équipements</NavLink>

        <NavLink to="/interventions">
          Interventions
        </NavLink>

        <NavLink to="/profile">Profil</NavLink>

        {user?.role === "admin" && (
          <>
            <NavLink to="/dashboard">
              Dashboard
            </NavLink>

            <NavLink to="/users">
              Utilisateurs
            </NavLink>
          </>
        )}
      </nav>

      <div className="user-menu">

        <span>{user?.name}</span>
        <button onClick={toggleTheme}>
        {dark ? "Mode clair" : "Mode sombre"}
      </button>
        <button onClick={handleLogout}>
          Déconnexion
        </button>

      </div>

    </header>
  );
}
