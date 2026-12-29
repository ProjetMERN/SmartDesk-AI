import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {

  const [dark, setDark] = useState(false);

  useEffect(() => {

    document.body.classList.toggle(
      "dark-theme",
      dark
    );

  }, [dark]);

  const toggleTheme = () => {
    setDark(previous => !previous);
  };

  return (

    <ThemeContext.Provider
      value={{ dark, toggleTheme }}
    >

      {children}

    </ThemeContext.Provider>

  );
}

export const useTheme = () =>
  useContext(ThemeContext);