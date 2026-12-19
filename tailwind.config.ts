import type { Config } from "tailwindcss";
import { THEME } from "./lib/theme";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: THEME.navy, bright: THEME.navyBright, dark: THEME.navyDark, light: "#E8EFFA" },
        gold: { DEFAULT: THEME.gold, dark: THEME.goldDark },
        maroon: { DEFAULT: THEME.goldDark, light: "#FFF6D6" },
      },
      fontFamily: { sans: ["'Noto Sans Devanagari'", "system-ui", "sans-serif"] },
      boxShadow: { card: "0 1px 3px rgba(10,46,110,.08), 0 8px 24px rgba(10,46,110,.06)" },
    },
  },
  plugins: [],
};
export default config;
