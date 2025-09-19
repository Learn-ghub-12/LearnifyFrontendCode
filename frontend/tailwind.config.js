/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // Include all React files
  ],
  theme: {
    extend: {
      colors: {
        purpleAccent: '#8e44ad', // Define a purple accent color
      },
    },
  },
  plugins: [require("tailwind-scrollbar")],
};



