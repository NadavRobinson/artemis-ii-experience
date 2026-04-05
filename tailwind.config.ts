import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "#060816",
        comet: "#7dd3fc",
        lunar: "#cbd5f5",
        signal: "#f59e0b",
        ember: "#fb7185"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(125, 211, 252, 0.18), 0 24px 80px rgba(6, 8, 22, 0.45)",
        halo: "0 0 48px rgba(125, 211, 252, 0.2)"
      },
      backgroundImage: {
        "grid-fade": "linear-gradient(rgba(125,211,252,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(125,211,252,0.06) 1px, transparent 1px)"
      },
      fontFamily: {
        display: ["Space Grotesk", "Segoe UI Variable Display", "sans-serif"],
        serif: ["Cormorant Garamond", "Georgia", "serif"],
        body: ["Manrope", "Segoe UI Variable Text", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;

