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
        background: "#09090b",
        surface: {
          50: "#18181b",
          100: "#27272a",
          200: "#3f3f46",
          dark: "#0e0d11",
          card: "rgba(24, 24, 27, 0.7)",
        },
        razor: {
          blue: "#3395ff",
          darkblue: "#0c2340",
          indigo: "#4f46e5",
          amber: "#f59e0b",
          gold: "#e5a855",
          emerald: "#10b981",
          crimson: "#ef4444",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "glass-gradient": "linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)",
        "gold-gradient": "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
        "glow-radial": "radial-gradient(circle at 50% 0%, rgba(245, 158, 11, 0.15), transparent 70%)",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "0.6", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.05)" },
        },
        waveform: {
          "0%, 100%": { height: "4px" },
          "50%": { height: "32px" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "pulse-glow": "pulseGlow 3s infinite ease-in-out",
        "waveform": "waveform 1.2s infinite ease-in-out",
        "shimmer": "shimmer 2s infinite",
      },
    },
  },
  plugins: [],
};
export default config;
