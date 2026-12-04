import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        maroon: {
          50: "#fbf4f5",
          100: "#f5e6e8",
          600: "#821a28",
          700: "#6B1420",
          800: "#540F18",
          900: "#3D0A11",
        },
        // Keep forest alias for admin pages so admin UI stays intact
        forest: {
          50: "#fbf4f5",
          100: "#f5e6e8",
          200: "#e8cfd3",
          600: "#821a28",
          700: "#6B1420",
          800: "#540F18",
          900: "#3D0A11",
        },
        gold: {
          100: "#faf3e3",
          200: "#f2e1b8",
          400: "#E0B867",
          500: "#C9A24B",
          600: "#A88232",
        },
        cream: {
          50: "#FFFFFF",
          100: "#FAF7F2",
          200: "#F2ECE3",
          300: "#E3DACD",
        },
        charcoal: "#2A2320",
        muted: "#6B625C",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
