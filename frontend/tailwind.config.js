/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Barlow Condensed", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
      },
      colors: {
        void: "#0A0E12",
        steel: "#14181D",
        "steel-line": "#242A31",
        paper: "#D8DEE4",
        muted: "#6B7480",
        healthy: "#2CFF8F",
        warning: "#FFB627",
        critical: "#FF3B4E",
        accent: "#2CFF8F",
        surface: "#14181D",
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,0.5)",
        "card-hover": "0 4px 20px rgba(44,255,143,0.06)",
      },
      keyframes: {
        "pulse-dot": {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.4 },
        },
        "trace-draw": {
          "0%": { strokeDashoffset: "240" },
          "100%": { strokeDashoffset: "0" },
        },
      },
      animation: {
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
        "trace-draw": "trace-draw 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
