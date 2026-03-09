/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Custom Dark-Toned Healthcare-Tech Color Palette
        background: '#1E1E2F', // App background
        surface: '#4C2A59',    // Card/Panels
        primary: '#9E4B8A',    // Accent/Highlight (CTA buttons, risk levels, selected states)
        text: '#FFFFFF',       // Headings, major labels
        textSecondary: '#E0E0E0', // Body text, labels (Updated from A3A3A3)
        border: '#2A2A3F',     // Dividers, card outlines (Updated from 3A2045)
        success: '#10B981',    // Green for success
        warning: '#F59E0B',    // Orange for warning
        error: '#EF4444',      // Red for error
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'sans-serif'], // Poppins or Inter for both platforms
      },
      borderRadius: {
        'DEFAULT': '12px', // Default rounded corners for elements
        'md': '16px',
        'lg': '24px', // More pronounced rounded corners for cards
        'xl': '32px',
        'full': '9999px',
      },
      boxShadow: {
        // Soft shadows for elevation, matching Figma template
        'card': '0px 2px 8px rgba(0, 0, 0, 0.1)', // Very subtle shadow for cards (no heavy shadows)
        'button': '0px 4px 10px rgba(158, 75, 138, 0.3)', // Shadow for primary button (soft hover glow)
        'nav': '0px -4px 15px rgba(0, 0, 0, 0.2)', // Shadow for bottom nav bar
      },
      keyframes: {
        // Pulse for record button (adapted for dark theme)
        'pulse-dark': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.08)', opacity: '0.8' },
        },
        // Waveform animation (more distinct bars)
        'wave-bar-dark': {
          '0%, 100%': { transform: 'scaleY(0.4)' },
          '50%': { transform: 'scaleY(1)' },
        },
        // Fade-in for elements
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'pulse-dark': 'pulse-dark 1.8s infinite ease-in-out',
        'wave-bar-dark': 'wave-bar-dark 1.2s infinite ease-in-out alternate',
        'fade-in-up': 'fade-in-up 0.6s ease-out forwards',
      },
    },
  },
  plugins: [],
}
