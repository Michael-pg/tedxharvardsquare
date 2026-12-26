import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** A Tailwind class with a value typed in by hand, e.g. `text-[17px]`. Lists of properties (`transition-[color,transform]`) are fine. */
const HAND_TYPED_VALUE =
  "/(^|[\\s:])-?(text|leading|tracking|bg|border|rounded|[pm][xytrbl]?|gap(-[xy])?|space-[xy]|size|[wh]|(min|max)-[wh]|inset(-[xy])?|top|right|bottom|left|z|aspect|opacity|duration|delay|ease)-\\[/";
const HAND_TYPED_MESSAGE = "No hand-typed values: use a token from src/app/globals.css, or add one there (DESIGN.md, section 4).";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // The parts of the design system a machine can check. The rest is DESIGN.md.
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: `Literal[value=${HAND_TYPED_VALUE}]`, message: HAND_TYPED_MESSAGE },
        { selector: `TemplateElement[value.raw=${HAND_TYPED_VALUE}]`, message: HAND_TYPED_MESSAGE },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/lib/gsap.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: ["gsap", "@gsap/react"].map((name) => ({ name, message: "Import from @/lib/gsap." })), patterns: ["gsap/*"].map((group) => ({ group: [group], message: "Import from @/lib/gsap." })) },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored agent skills — third-party source we do not maintain or ship.
    ".claude/**",
  ]),
]);

export default eslintConfig;
