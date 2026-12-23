import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
    {
        ignores: [".next/**", "out/**", "build/**", "next-env.d.ts", "src/paraglide/**"]
    },
    ...nextVitals,
    ...nextTypescript,
    {
        settings: { next: { rootDir: import.meta.dirname } },
        rules: {
            "@typescript-eslint/no-explicit-any": "warn",
            "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
            // Only matter with the React Compiler, which we don't use
            "react-hooks/set-state-in-effect": "off",
            "react-hooks/immutability": "off",
            "react-hooks/preserve-manual-memoization": "off"
        }
    }
];

export default eslintConfig;
