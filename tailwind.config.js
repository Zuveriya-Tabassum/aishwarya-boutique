/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "hsl(var(--navy) / <alpha-value>)",
        "navy-soft": "hsl(var(--navy-soft) / <alpha-value>)",
        gold: "hsl(var(--gold) / <alpha-value>)",
        "gold-light": "hsl(var(--gold-light) / <alpha-value>)",
        "gold-dark": "hsl(var(--gold-dark) / <alpha-value>)",
        ivory: "hsl(var(--ivory) / <alpha-value>)",
        cream: "hsl(var(--cream) / <alpha-value>)",
        ink: "hsl(var(--ink) / <alpha-value>)",
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', "Georgia", "serif"],
        body: ['"Jost"', "system-ui", "sans-serif"],
        script: ['"Cormorant Garamond"', "Georgia", "serif"],
      },
      boxShadow: {
        gold: "0 18px 40px -18px hsl(var(--gold) / 0.6)",
        "gold-lg": "0 26px 60px -22px hsl(var(--gold) / 0.65)",
        soft: "0 24px 70px -40px hsl(var(--navy) / 0.45)",
      },
    },
  },
  plugins: [],
};
