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
        // Brand Colors
        gold: {
          DEFAULT: "#C9A962",
          light: "#D4BC7E",
          dark: "#B8964F",
          subtle: "rgba(201, 169, 98, 0.1)",
        },
        // Warm Neutrals
        warm: {
          white: "#FFFBF5",
          cream: "#F8F3EB",
          sand: "#E8DFD0",
          stone: "#D4C9B8",
        },
        // Background Colors
        background: {
          DEFAULT: "#FDFBF7",
          secondary: "#F5F0E8",
          tertiary: "#EDE6DB",
        },
        // Foreground Colors
        foreground: {
          DEFAULT: "#1A1A1A",
          secondary: "#4A4A4A",
          muted: "#8A8A8A",
        },
        // Charcoal
        charcoal: {
          DEFAULT: "#2C2C2C",
          light: "#3D3D3D",
        },
        // Semantic
        error: {
          DEFAULT: "#DC2626",
          light: "#FEE2E2",
        },
        success: {
          DEFAULT: "#059669",
          light: "#D1FAE5",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      fontSize: {
        "display-xl": ["4rem", { lineHeight: "1.1", letterSpacing: "-0.03em" }],
        "display-lg": ["3rem", { lineHeight: "1.15", letterSpacing: "-0.02em" }],
        "display-md": ["2.25rem", { lineHeight: "1.2", letterSpacing: "-0.02em" }],
        "display-sm": ["1.75rem", { lineHeight: "1.25", letterSpacing: "-0.01em" }],
        "body-lg": ["1.125rem", { lineHeight: "1.6" }],
        "body-md": ["1rem", { lineHeight: "1.6" }],
        "body-sm": ["0.875rem", { lineHeight: "1.5" }],
        "caption": ["0.75rem", { lineHeight: "1.4" }],
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "30": "7.5rem",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      boxShadow: {
        "soft": "0 4px 12px rgba(0, 0, 0, 0.05)",
        "elevated": "0 12px 40px rgba(0, 0, 0, 0.08)",
        "gold": "0 4px 20px rgba(201, 169, 98, 0.25)",
        "gold-lg": "0 8px 30px rgba(201, 169, 98, 0.35)",
      },
      transitionTimingFunction: {
        "smooth": "cubic-bezier(0.4, 0, 0.2, 1)",
        "bounce-soft": "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
      transitionDuration: {
        "400": "400ms",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-down": {
          "0%": { opacity: "0", transform: "translateY(-10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "slide-in-right": {
          "0%": { opacity: "0", transform: "translateX(20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.5s ease-out forwards",
        "fade-in-up": "fade-in-up 0.5s ease-out forwards",
        "fade-in-down": "fade-in-down 0.3s ease-out forwards",
        "scale-in": "scale-in 0.3s ease-out forwards",
        "slide-in-right": "slide-in-right 0.4s ease-out forwards",
        "shimmer": "shimmer 2s linear infinite",
      },
      backgroundImage: {
        "gradient-gold": "linear-gradient(135deg, #D4BC7E 0%, #C9A962 50%, #B8964F 100%)",
        "gradient-hero": "linear-gradient(135deg, #2C2C2C 0%, #1a1a2e 50%, #2C2C2C 100%)",
        "gradient-warm": "linear-gradient(180deg, #FFFBF5 0%, #F8F3EB 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
