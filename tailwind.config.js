/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        display: ['"Fraunces"', "ui-serif", "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      colors: {
        // Semantic shadcn-compatible tokens (driven by CSS vars in index.css)
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Branded names available everywhere
        ink: "hsl(var(--ink))",
        paper: "hsl(var(--paper))",
        cream: "hsl(var(--cream))",
        teal: {
          DEFAULT: "hsl(var(--teal))",
          deep: "hsl(var(--teal-deep))",
        },
        amber: {
          DEFAULT: "hsl(var(--amber))",
          deep: "hsl(var(--amber-deep))",
        },
        rose: {
          DEFAULT: "hsl(var(--rose))",
          deep: "hsl(var(--rose-deep))",
        },
        sage: {
          DEFAULT: "hsl(var(--sage))",
          deep: "hsl(var(--sage-deep))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-slow": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        // UX Pro Max §7: ease-out for entering, soft cubic-bezier for natural feel.
        "accordion-down": "accordion-down 220ms var(--ease-out-soft, ease-out)",
        "accordion-up": "accordion-up 180ms var(--ease-in-soft, ease-in)",
        "fade-in": "fade-in 320ms var(--ease-out-soft, ease-out) both",
        "fade-in-slow": "fade-in-slow 560ms var(--ease-out-soft, ease-out) both",
        shimmer: "shimmer 2.5s linear infinite",
      },
      transitionTimingFunction: {
        "out-soft": "var(--ease-out-soft, cubic-bezier(0.22, 1, 0.36, 1))",
        "in-soft": "var(--ease-in-soft, cubic-bezier(0.4, 0, 1, 1))",
        spring: "var(--ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1))",
      },
      backgroundImage: {
        "dot-grid":
          "radial-gradient(hsl(var(--ink) / 0.08) 1px, transparent 1px)",
        "grain":
          "url(\"data:image/svg+xml;utf8,<svg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.07 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
      },
      boxShadow: {
        "soft": "0 1px 2px 0 hsl(var(--ink) / 0.04), 0 1px 3px 0 hsl(var(--ink) / 0.06)",
        "card": "0 1px 0 0 hsl(var(--ink) / 0.04), 0 1px 2px 0 hsl(var(--ink) / 0.04), 0 6px 24px -8px hsl(var(--ink) / 0.08)",
        "ring": "0 0 0 4px hsl(var(--teal) / 0.15)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
