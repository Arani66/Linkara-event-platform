/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}", "node_modules/flowbite-react/lib/esm/**/*.js"],
  darkMode: 'class', // Disable automatic dark mode
  theme: {
    extend: {
      colors: {
        "primary": "#04445f",} 
        
    },
  },
  plugins: [ require('flowbite'),require('daisyui')],
  daisyui: {
    themes: ["light"], // Only use light theme
    darkTheme: false, // Disable dark theme
  },
  
}
