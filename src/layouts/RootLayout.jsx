import {
  Link,
  Outlet
} from "react-router-dom";

export default function RootLayout() {
  return (
    <>
      <header>
        <Link to="/tickets">SmartDesk AI</Link>
      </header>

      <main>
        <Outlet />
      </main>
    </>
  );
}