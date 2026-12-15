import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Menlo", "monospace"],
      },
      colors: {
        canvas: "#F8FAFC",
        surface: "#FFFFFF",
        border: "#E2E8F0",
        "text-primary": "#0F172A",
        "text-secondary": "#475569",
        action: "#0F172A",
        "status-verified": "#DCFCE7",
        "status-warning": "#FEF3C7",
        "status-critical": "#FEE2E2",
        "status-verified-text": "#166534",
        "status-warning-text": "#92400E",
        "status-critical-text": "#991B1B",
      },
    },
  },
  plugins: [],
};

export default config;
