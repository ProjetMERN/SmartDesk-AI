import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";
import Dashboard from "./pages/Dashboard.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Profile from "./pages/Profile.jsx";
import Users from "./pages/Users.jsx";

import TicketList from "./pages/tickets/TicketList.jsx";
import TicketDetail from "./pages/tickets/TicketDetail.jsx";

import AssetList from "./pages/assets/AssetList.jsx";

import InterventionList
  from "./pages/interventions/InterventionList.jsx";

import ProtectedRoute
  from "./components/ProtectedRoute.jsx";

import AdminRoute
  from "./components/AdminRoute.jsx";

import RootLayout from "./layouts/RootLayout.jsx";

export default function App() {

  return (
    <Routes>

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route element={<ProtectedRoute />}>

        <Route element={<RootLayout />}>

          <Route
            index
            element={<Navigate to="/tickets" replace />}
          />

          <Route
            path="/profile"
            element={<Profile />}
          />

          <Route
            path="/tickets"
            element={<TicketList />}
          />

          <Route
            path="/tickets/:id"
            element={<TicketDetail />}
          />

          <Route
            path="/assets"
            element={<AssetList />}
          />

          <Route
            path="/interventions"
            element={<InterventionList />}
          />

          <Route element={<AdminRoute />}>

            <Route
              path="/users"
              element={<Users />}
            />
            <Route
              path="/dashboard"
              element={<Dashboard />}
            />
          </Route>

        </Route>

      </Route>

      <Route
        path="*"
        element={<h1>404 — Page introuvable</h1>}
      />

    </Routes>
  );
}