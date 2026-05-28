/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: { primary: "#0a0a0f", secondary: "#12121a", tertiary: "#1a1a25", hover: "#22222e" },
        border: { DEFAULT: "#2a2a3a", hover: "#3a3a4a" },
        text: { primary: "#e8e8ed", secondary: "#8888a0", muted: "#555568" },
        accent: { DEFAULT: "#6366f1", hover: "#818cf8", muted: "#4f46e5" },
        success: { DEFAULT: "#22c55e", muted: "#16a34a" },
        danger: { DEFAULT: "#ef4444", muted: "#dc2626" },
        warning: { DEFAULT: "#f59e0b", muted: "#d97706" },
        info: { DEFAULT: "#3b82f6", muted: "#2563eb" },
      },
    },
  },
  plugins: [],
};
