/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#2563eb",
        accent: "#f59e0b",
        success: "#10b981",
        danger: "#ef4444",
        surface: "#1e293b",
        "surface-light": "#f8fafc",
      },
    },
  },
  plugins: [],
};
