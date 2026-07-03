import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        graphite: "#1f2937",
        brand: {
          blue: "#2563eb",
          orange: "#f97316"
        }
      }
    }
  },
  plugins: []
};

export default config;
