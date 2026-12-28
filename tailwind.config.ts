import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        sunken: "var(--sunken)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        line: "var(--line)",
        "line-strong": "var(--line-strong)",
        accent: "var(--accent)",
        "accent-ink": "var(--accent-ink)",
        "accent-text": "var(--accent-text)",
        ok: "var(--ok)",
        warn: "var(--warn)",
        fail: "var(--fail)",
        // Backwards compatibility aliases
        background: "var(--bg)",
        foreground: "var(--ink)",
        apple: {
          blue: "var(--accent)",
          dark: "var(--ink)",
          gray: "var(--sunken)",
          subtle: "var(--muted)",
          border: "var(--line)",
          green: "var(--ok)",
          red: "var(--fail)",
          yellow: "var(--warn)",
        },
      },
      borderRadius: {
        sm: "calc(var(--r) * 0.5)",
        DEFAULT: "var(--r)",
        md: "var(--r)",
        lg: "calc(var(--r) * 1.5)",
        xl: "calc(var(--r) * 2.2)",
        "2xl": "calc(var(--r) * 3)",
      },
      fontFamily: {
        sans: ['"Archivo Variable"', "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        mono: ['"Martian Mono Variable"', "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.23, 1, 0.32, 1)",
        "in-out": "cubic-bezier(0.77, 0, 0.175, 1)",
      },
    },
  },
  plugins: [],
};
export default config;
