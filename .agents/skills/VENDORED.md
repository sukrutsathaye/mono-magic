# Vendored agent skills

Third-party skills copied verbatim from their upstream repositories so every agent
(Claude Code, Gemini, Codex, ...) gets the same pinned version. Each skill folder
keeps its upstream LICENSE. Do not edit these in place: re-vendor from upstream.

To update a skill: shallow-clone the upstream repo, replace the folder, copy the
repo LICENSE into it, and bump the commit below.

| Skill                                       | Upstream                                                                              | Path                                               | Commit    | License      |
| ------------------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------- | --------- | ------------ |
| `supabase`                                  | [supabase/agent-skills](https://github.com/supabase/agent-skills)                     | `skills/supabase`                                  | `c9be0e9` | MIT          |
| `supabase-postgres-best-practices`          | [supabase/agent-skills](https://github.com/supabase/agent-skills)                     | `skills/supabase-postgres-best-practices`          | `c9be0e9` | MIT          |
| `firebase-basics`                           | [firebase/agent-skills](https://github.com/firebase/agent-skills)                     | `skills/firebase-basics`                           | `6bacac6` | Apache-2.0   |
| `firebase-auth-basics`                      | [firebase/agent-skills](https://github.com/firebase/agent-skills)                     | `skills/firebase-auth-basics`                      | `6bacac6` | Apache-2.0   |
| `firebase-firestore`                        | [firebase/agent-skills](https://github.com/firebase/agent-skills)                     | `skills/firebase-firestore`                        | `6bacac6` | Apache-2.0   |
| `firestore-rules-creation`                  | [firebase/agent-skills](https://github.com/firebase/agent-skills)                     | `skills/firestore-rules-creation`                  | `6bacac6` | Apache-2.0   |
| `firebase-security-rules-auditor`           | [firebase/agent-skills](https://github.com/firebase/agent-skills)                     | `skills/firebase-security-rules-auditor`           | `6bacac6` | Apache-2.0   |
| `expo-overview`                             | [expo/skills](https://github.com/expo/skills)                                         | `plugins/expo/skills/expo-overview`                | `759923e` | MIT          |
| `expo-router`                               | [expo/skills](https://github.com/expo/skills)                                         | `plugins/expo/skills/expo-router`                  | `759923e` | MIT          |
| `expo-project-structure`                    | [expo/skills](https://github.com/expo/skills)                                         | `plugins/expo/skills/expo-project-structure`       | `759923e` | MIT          |
| `expo-upgrade`                              | [expo/skills](https://github.com/expo/skills)                                         | `plugins/expo/skills/expo-upgrade`                 | `759923e` | MIT          |
| `expo-data-fetching`                        | [expo/skills](https://github.com/expo/skills)                                         | `plugins/expo/skills/expo-data-fetching`           | `759923e` | MIT          |
| `flutter-apply-architecture-best-practices` | [flutter/skills](https://github.com/flutter/skills)                                   | `skills/flutter-apply-architecture-best-practices` | `e5558ea` | BSD-3-Clause |
| `flutter-add-widget-test`                   | [flutter/skills](https://github.com/flutter/skills)                                   | `skills/flutter-add-widget-test`                   | `e5558ea` | BSD-3-Clause |
| `flutter-add-widget-preview`                | [flutter/skills](https://github.com/flutter/skills)                                   | `skills/flutter-add-widget-preview`                | `e5558ea` | BSD-3-Clause |
| `flutter-build-responsive-layout`           | [flutter/skills](https://github.com/flutter/skills)                                   | `skills/flutter-build-responsive-layout`           | `e5558ea` | BSD-3-Clause |
| `flutter-fix-layout-issues`                 | [flutter/skills](https://github.com/flutter/skills)                                   | `skills/flutter-fix-layout-issues`                 | `e5558ea` | BSD-3-Clause |
| `dart-run-static-analysis`                  | [flutter/skills](https://github.com/flutter/skills)                                   | `skills/dart-run-static-analysis`                  | `e5558ea` | BSD-3-Clause |
| `dart-add-unit-test`                        | [flutter/skills](https://github.com/flutter/skills)                                   | `skills/dart-add-unit-test`                        | `e5558ea` | BSD-3-Clause |
| `dart-collect-coverage`                     | [flutter/skills](https://github.com/flutter/skills)                                   | `skills/dart-collect-coverage`                     | `e5558ea` | BSD-3-Clause |
| `react-native-best-practices`               | [callstackincubator/agent-skills](https://github.com/callstackincubator/agent-skills) | `skills/react-native-best-practices`               | `59e9d17` | MIT          |
| `vercel-react-best-practices`               | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills)               | `skills/react-best-practices`                      | `18e8440` | MIT          |
| `vercel-composition-patterns`               | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills)               | `skills/composition-patterns`                      | `18e8440` | MIT          |
| `web-design-guidelines`                     | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills)               | `skills/web-design-guidelines`                     | `18e8440` | MIT          |

Local modifications: `react-native-best-practices/references/images/` (about 6.3 MB of
screenshots) is omitted. The text references still name those images; open them
upstream if needed.
