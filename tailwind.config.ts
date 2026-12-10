import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-condensed)", "system-ui", "sans-serif"],
        condensed: ["var(--font-condensed)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        electric: "#087CF0",
        signal: "#FFD600",
        charcoal: "#111820",
        "charcoal-soft": "#19222D",
        offwhite: "#F3F0E8",
        "offwhite-alt": "#E7E2D6",
        // Semantic aliases for Admin CMS & shared components
        paper: "#F3F0E8",
        "paper-alt": "#E7E2D6",
        "paper-card": "#FFFFFF",
        darkroom: "#111820",
        ink: "#111820",
        "ink-muted": "#4E5A68",
        cobalt: "#087CF0",
        "cobalt-soft": "rgba(8, 124, 240, 0.10)",
        coral: "#FFD600",
        sage: "#087CF0",
        rule: "rgba(17, 24, 32, 0.14)",
        "rule-strong": "rgba(17, 24, 32, 0.28)",
      },
      boxShadow: {
        editorial: "0 14px 36px -18px rgba(17, 24, 32, 0.22)",
        "editorial-lg": "0 28px 70px -24px rgba(17, 24, 32, 0.45)",
        hard: "4px 4px 0px 0px #111820",
        "hard-blue": "5px 5px 0px 0px #087CF0",
        "hard-yellow": "5px 5px 0px 0px #FFD600",
        "hard-cobalt": "4px 4px 0px 0px #087CF0",
      },
    },
  },
  plugins: [],
};

export default config;
