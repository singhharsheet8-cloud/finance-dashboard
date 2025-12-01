import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Groww-inspired color palette
        primary: {
          green: "#00D09C",
          red: "#FF3A5C",
        },
        background: {
          light: "#FFFFFF",
          dark: "#0F172A",
        },
        surface: {
          light: "#F8F9FA",
          dark: "#1E293B",
        },
        text: {
          primary: {
            light: "#1E293B",
            dark: "#F1F5F9",
          },
          secondary: "#64748B",
        },
        border: "#E2E8F0",
        accent: "#3B82F6",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        heading: ["Poppins", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
        button: "8px",
        input: "8px",
        badge: "20px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0, 0, 0, 0.1)",
        "card-hover": "0 4px 6px rgba(0, 0, 0, 0.1)",
      },
    },
  },
  plugins: [],
  darkMode: "class",
};
export default config;


