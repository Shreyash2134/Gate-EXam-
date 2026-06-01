/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        darkBg: "#0a0a0f",
        panelBg: "#12121e",
        borderDark: "#1e1e2f",
        brandPrimary: "#6366f1", // Indigo
        brandAccent: "#a855f7",  // Purple
        brandGreen: "#10b981",   // Emerald
        brandRed: "#f43f5e",     // Rose
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        glow: '0 0 15px rgba(99, 102, 241, 0.4)',
      }
    },
  },
  plugins: [],
}
