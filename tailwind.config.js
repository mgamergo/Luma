/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "var(--color-background)",
        surface: "var(--color-surface)",
        "surface-light": "var(--color-surface-light)",
        "surface-elevated": "var(--color-surface-elevated)",
        border: "var(--color-border)",
        "border-light": "var(--color-border-light)",
        primary: "var(--color-primary)",
        "primary-light": "var(--color-primary-light)",
        "primary-dim": "var(--color-primary-dim)",
        accent: {
          macro: "#FF6B6B",
          workout: "#4ECDC4",
          steps: "#38BDF8",
          water: "#67E8F9",
          skincare: "#FCD34D",
          dsa: "#C084FC",
          study: "#FB923C",
          strava: "#FC4C02",
        },
        text: {
          DEFAULT: "var(--color-text)",
          secondary: "var(--color-text-secondary)",
          muted: "var(--color-text-muted)",
        },
      },
    },
  },
  plugins: [],
};
