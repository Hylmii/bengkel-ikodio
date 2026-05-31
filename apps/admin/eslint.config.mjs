import { nextJsConfig } from "@repo/eslint-config/next-js";

/** @type {import("eslint").Linter.Config[]} */
export default [
  { ignores: ["tailwind.config.js", "postcss.config.js", "next.config.js", ".next/**"] },
  ...nextJsConfig,
];
