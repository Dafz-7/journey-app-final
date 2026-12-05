import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-jakarta)", "Inter", "sans-serif"] },
      colors: { journey: { sand: "#fbf9f5", teal: "#0a6c5b" } },
      boxShadow: {
        "ios-card": "0 4px 24px -2px rgba(15,23,42,0.05), 0 2px 6px -1px rgba(15,23,42,0.03)",
        "ios-floating": "0 12px 36px -4px rgba(0,0,0,0.08), 0 4px 12px -2px rgba(0,0,0,0.04)",
        phone: "0 25px 50px -12px rgba(15,23,42,0.25), 0 0 0 3px #1e293b, 0 0 0 5px #475569",
      },
    },
  },
  plugins: [],
};

export default config;
