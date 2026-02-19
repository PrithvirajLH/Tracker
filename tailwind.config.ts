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
        whoop: {
          bg: "#0a0a0b",
          surface: "#141416",
          card: "#1a1a1d",
          border: "#2a2a2e",
          muted: "#71717a",
          green: "#00c853",
          teal: "#00b8d4",
          strain: "#ff6b35",
          recovery: "#00c853",
          sleep: "#7c4dff",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
