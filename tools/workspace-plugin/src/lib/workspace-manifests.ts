/**
 * Registers a Go module directory inside the workspace root `go.work` file.
 *
 * @param existingGoWork - Existing contents of `go.work` (or `null` if absent).
 * @param moduleRelDir - Workspace-relative module path (e.g., `libs/utils/go-cache`).
 * @returns Updated `go.work` file contents with sorted `use (...)` directives.
 */
export function upsertGoWorkMember(
  existingGoWork: string | null,
  moduleRelDir: string
): string {
  const normalizedEntry = `./${moduleRelDir.replace(/^\.?\//, '')}`;
  const goVersionMatch = existingGoWork?.match(/^go\s+([0-9.]+)/m);
  const goVersion = goVersionMatch?.[1] ?? '1.24.3';

  const entries = new Set<string>([normalizedEntry]);
  if (existingGoWork) {
    for (const rawLine of existingGoWork.split('\n')) {
      const trimmed = rawLine.trim();
      if (trimmed.startsWith('./')) {
        entries.add(trimmed);
      } else if (trimmed.startsWith('use ./')) {
        entries.add(trimmed.slice(4).trim());
      }
    }
  }

  const sorted = [...entries].sort((a, b) => a.localeCompare(b));
  return [
    `go ${goVersion}`,
    '',
    'use (',
    ...sorted.map((entry) => `\t${entry}`),
    ')',
    '',
  ].join('\n');
}

/**
 * Registers an explicit crate path in root `Cargo.toml` `[workspace].members`
 * when not already matched by the `libs/<domain>/rs-<name>` workspace glob.
 *
 * @param existingCargoToml - Existing root `Cargo.toml` contents (or `null`).
 * @param crateRelDir - Workspace-relative crate path (e.g., `apps/api-rs-gateway`).
 * @returns Updated `Cargo.toml` contents.
 */
export function upsertCargoWorkspaceMember(
  existingCargoToml: string | null,
  crateRelDir: string
): string {
  const cleanDir = crateRelDir.replace(/^\.?\//, '');
  if (!existingCargoToml) {
    return [
      '[workspace]',
      'resolver = "2"',
      'members = [',
      '  "libs/*/rs-*",',
      ...(cleanDir.startsWith('libs/') ? [] : [`  "${cleanDir}",`]),
      ']',
      '',
    ].join('\n');
  }

  if (
    (cleanDir.startsWith('libs/') && existingCargoToml.includes('"libs/*/rs-*"')) ||
    existingCargoToml.includes(`"${cleanDir}"`)
  ) {
    return existingCargoToml;
  }

  return existingCargoToml.replace(
    /members\s*=\s*\[([\s\S]*?)\]/m,
    (_match, inner: string) => {
      const trimmedInner = inner.trimEnd();
      return `members = [${trimmedInner}\n  "${cleanDir}",\n]`;
    }
  );
}
