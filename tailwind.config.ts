import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        canvas: "#FBF9F4",
        surface: "#FFFFFF",
        "soft-green": "#F1F6EF",
        ink: "#18261E",
        muted: "#5C6B61",
        line: "#E3E8DF",
        forest: {
          50: "#F1F6F2",
          100: "#DDEBE1",
          200: "#BCD6C4",
          300: "#8FB79C",
          400: "#5E9272",
          500: "#3A7456",
          600: "#245C42",
          700: "#174835",
          800: "#11382A",
          900: "#0C2A1F",
          950: "#071B14",
        },
        harvest: {
          50: "#FBF6E9",
          100: "#F5E9C8",
          200: "#EBD394",
          300: "#DFB95C",
          400: "#CFA03E",
          500: "#B8872C",
          600: "#936A22",
          700: "#74521C",
          800: "#5B4019",
          900: "#483316",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(12, 42, 31, 0.04), 0 6px 20px -8px rgba(12, 42, 31, 0.08)",
        "card-hover": "0 4px 12px rgba(12, 42, 31, 0.06), 0 16px 32px -12px rgba(12, 42, 31, 0.14)",
        elevated: "0 12px 40px -12px rgba(7, 27, 20, 0.28)",
      },
      borderRadius: {
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
      },
    },
  },
  plugins: [animate],
};
export default config;
