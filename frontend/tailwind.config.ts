import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17201A",
        field: "#F5F7F2",
        line: "#D9E1D2",
        moss: "#526C4C",
        ember: "#B65A35",
        sky: "#4D7EA8"
      },
      boxShadow: {
        panel: "0 18px 60px rgba(23, 32, 26, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
