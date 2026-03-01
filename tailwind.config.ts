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
        bhagwa: {
          50: "#FFF7ED",
          100: "#FFEDD5",
          200: "#FED7AA",
          300: "#FDBA74",
          400: "#FB923C",
          500: "#FF671F",
          600: "#EA580C",
          700: "#C2410C",
          800: "#9A3412",
          900: "#7C2D12",
          950: "#431407",
        },
        maratha: {
          dark: "#1A1207",
          brown: "#2D1F0E",
          charcoal: "#1E1E1E",
          gold: "#D4A843",
          cream: "#FFF8F0",
        },
      },
      fontFamily: {
        heading: ['"Georgia"', '"Times New Roman"', "serif"],
        body: ['"Inter"', '"Segoe UI"', "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gradient-maratha":
          "linear-gradient(135deg, #FF671F 0%, #C2410C 50%, #7C2D12 100%)",
        "gradient-dark":
          "linear-gradient(135deg, #1A1207 0%, #2D1F0E 100%)",
      },
    },
  },
  plugins: [],
};
export default config;
