import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";

import {
  ThemeProvider
} from "../context/ThemeContext.jsx";

export default function RootLayout() {

  return (

    <ThemeProvider>

      <Navbar />

      <main className="main-content">
        <Outlet />
      </main>

    </ThemeProvider>
  );
}