import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#faf9f7",
          card: "#ffffff",
        },
        text: {
          primary: "#1c1c1e",
          secondary: "#48484a",
          muted: "#8e8e93",
        },
        mesh: {
          warm: "#f09070",
          peach: "#f5c0a0",
          sand: "#e8d8c0",
          sky: "#a0c8e0",
        },
      },
      fontFamily: {
        heading: [
          "var(--font-noto-sans)",
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          "sans-serif",
        ],
        display: [
          "var(--font-epilogue)",
          "-apple-system",
          "BlinkMacSystemFont",
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          "sans-serif",
        ],
        body: [
          "var(--font-ibm-plex)",
          "-apple-system",
          "BlinkMacSystemFont",
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          "sans-serif",
        ],
      },
      borderRadius: {
        card: "20px",
        tag: "8px",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(25px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.92)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out forwards",
        "fade-up-delay": "fade-up 0.6s ease-out 0.15s forwards",
        "fade-up-delay-2": "fade-up 0.6s ease-out 0.3s forwards",
        "scale-in": "scale-in 0.7s ease-out 0.2s forwards",
      },
    },
  },
  plugins: [],
};
export default config;
