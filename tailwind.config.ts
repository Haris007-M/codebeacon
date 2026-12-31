import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B1F33",
        sea: "#EEF3F5",
        mist: "#C9D8DE",
        beam: "#FFB020",
        teal: "#0F766E",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "Georgia", "serif"],
      },
    },
  },
  // `wide:` large screens that are wider than tall. The hero stacks its text everywhere else (keep in step with LighthouseStage).
  plugins: [plugin(({ addVariant }) => addVariant("wide", "@media (min-width: 1024px) and (min-aspect-ratio: 1/1)"))],
};
export default config;
