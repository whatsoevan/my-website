/** @type {import("prettier").Config} */
export default {
  plugins: [
    // Pinned to 0.14.x: prettier-plugin-tailwindcss 0.8 can't read the 1.x AST,
    // so class sorting silently stops working in .astro files.
    "prettier-plugin-astro",
    "prettier-plugin-svelte",
    "prettier-plugin-tailwindcss", // must come last
  ],
  overrides: [
    { files: "*.astro", options: { parser: "astro" } },
    { files: "*.svelte", options: { parser: "svelte" } },
  ],
  // Tailwind v4: class sorting reads the theme from the CSS entry point.
  tailwindStylesheet: "./src/styles/global.css",
};
