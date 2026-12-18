import nx from "@nx/eslint-plugin";
import regexp from "eslint-plugin-regexp";

export default [
    ...nx.configs["flat/base"],
    ...nx.configs["flat/typescript"],
    ...nx.configs["flat/javascript"],
    {
      "ignores": [
        "**/dist",
        "**/out-tsc",
        "**/vitest.config.*.timestamp*",
        "**/test-output/**",
        "**/coverage/**",
        "**/generated/**",
        "**/test-output"
      ]
    },
    {
        // Secure coding: block regexes that can backtrack super-linearly (ReDoS),
        // the same class CodeQL reports as js/polynomial-redos.
        files: ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx", "**/*.mjs", "**/*.cjs"],
        plugins: { regexp },
        rules: {
            "regexp/no-super-linear-backtracking": "error",
            "regexp/no-super-linear-move": "error",
            "regexp/no-misleading-capturing-group": "error",
        },
    },
    {
        files: [
            "**/*.ts",
            "**/*.tsx",
            "**/*.js",
            "**/*.jsx"
        ],
        rules: {
            "@nx/enforce-module-boundaries": [
                "error",
                {
                    enforceBuildableLibDependency: true,
                    allow: [
                        "^.*/eslint(\\.base)?\\.config\\.[cm]?[jt]s$"
                    ],
                    depConstraints: [
                        {
                            sourceTag: "scope:utils",
                            onlyDependOnLibsWithTags: [
                                "scope:utils"
                            ]
                        },
                        {
                            sourceTag: "scope:ui",
                            onlyDependOnLibsWithTags: [
                                "scope:ui",
                                "scope:utils"
                            ]
                        },
                        {
                            sourceTag: "scope:data-access",
                            onlyDependOnLibsWithTags: [
                                "scope:data-access",
                                "scope:utils"
                            ]
                        },
                        {
                            sourceTag: "scope:features",
                            onlyDependOnLibsWithTags: [
                                "scope:features",
                                "scope:ui",
                                "scope:data-access",
                                "scope:utils"
                            ]
                        },
                        {
                            sourceTag: "scope:app",
                            onlyDependOnLibsWithTags: [
                                "scope:features",
                                "scope:ui",
                                "scope:data-access",
                                "scope:utils"
                            ]
                        },
                        {
                            sourceTag: "type:interfaces",
                            onlyDependOnLibsWithTags: [
                                "type:interfaces",
                                "type:util"
                            ]
                        }
                    ]
                }
            ]
        }
    },
    {
        files: [
            "**/*.ts",
            "**/*.tsx",
            "**/*.cts",
            "**/*.mts",
            "**/*.js",
            "**/*.jsx",
            "**/*.cjs",
            "**/*.mjs"
        ],
        // Override or add rules here
        rules: {}
    },
    {
        files: [
            "**/*.json"
        ],
        // Override or add rules here
        rules: {},
        languageOptions: {
            parser: await import("jsonc-eslint-parser")
        }
    }
];
