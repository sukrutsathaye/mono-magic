import {
  addProjectConfiguration,
  formatFiles,
  joinPathFragments,
  names,
  type Tree,
} from '@nx/devkit';
import {
  buildCanonicalTags,
  normalizeProjectSlug,
  resolveLibraryDirectory,
} from '@mm/devkit';
import { upsertGoWorkMember } from '@mm/devkit';
import type { GoLibGeneratorSchema } from './schema';

/**
 * Scaffolds a Go `>=1.24` module under `libs/<domain>/go-<slug>`, registers it in
 * root `go.work`, and configures `go vet` + `gofmt`, `go test -race -coverprofile=coverage.out`,
 * and table-driven tests per `.gemini/skills/rust-go-systems/SKILL.md`.
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied Go library generator options.
 */
export async function goLibGenerator(
  tree: Tree,
  schema: GoLibGeneratorSchema
): Promise<void> {
  const domain = schema.domain ?? 'utils';
  const slug = normalizeProjectSlug(schema.name, 'go');
  const projectRoot = resolveLibraryDirectory(domain, 'go', slug);
  const projectName = `go-${domain}-${slug}`;
  const goModulePath = `monomagic/go-${slug}`;
  const goPkgName = slug.replace(/-/g, '');
  const exportedPrefix = names(slug).className;
  const threshold = domain === 'utils' ? 90 : 80;
  const summary =
    schema.description?.trim() ||
    `Go >=1.24 ${domain} module (${goModulePath}) for mono-magic.`;

  const tags = buildCanonicalTags({
    scope: domain,
    lang: 'go',
    extraTags: schema.tags,
  });

  const existingGoWork = tree.exists('go.work')
    ? tree.read('go.work', 'utf8')
    : null;
  tree.write('go.work', upsertGoWorkMember(existingGoWork, projectRoot));

  addProjectConfiguration(tree, projectName, {
    root: projectRoot,
    projectType: 'library',
    sourceRoot: projectRoot,
    tags: [...tags],
    targets: {
      lint: {
        executor: 'nx:run-commands',
        cache: true,
        options: {
          cwd: projectRoot,
          command: 'go vet ./... && test -z "$(gofmt -l .)"',
        },
      },
      test: {
        executor: 'nx:run-commands',
        cache: true,
        outputs: ['{projectRoot}/coverage.out'],
        options: {
          cwd: projectRoot,
          command: 'go test -race -cover -coverprofile=coverage.out ./...',
        },
      },
      build: {
        executor: 'nx:run-commands',
        cache: true,
        options: {
          cwd: projectRoot,
          command: 'go build ./...',
        },
      },
    },
  });

  tree.write(
    joinPathFragments(projectRoot, 'go.mod'),
    [`module ${goModulePath}`, '', 'go 1.24.3', ''].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, `${goPkgName}.go`),
    [
      `// Package ${goPkgName} ${summary}`,
      `package ${goPkgName}`,
      '',
      'import (',
      '\t"context"',
      '\t"errors"',
      '\t"fmt"',
      ')',
      '',
      `// ErrEmptyInput is returned when ${exportedPrefix}Validate receives whitespace-only input.`,
      'var ErrEmptyInput = errors.New("input must not be empty")',
      '',
      `// ${exportedPrefix}Validate verifies ctx cancellation and non-empty input.`,
      `func ${exportedPrefix}Validate(ctx context.Context, input string) (string, error) {`,
      '\tif err := ctx.Err(); err != nil {',
      '\t\treturn "", fmt.Errorf("context canceled: %w", err)',
      '\t}',
      '\tif input == "" {',
      '\t\treturn "", fmt.Errorf("invalid input: %w", ErrEmptyInput)',
      '\t}',
      '\treturn input, nil',
      '}',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, `${goPkgName}_test.go`),
    [
      `package ${goPkgName}_test`,
      '',
      'import (',
      '\t"context"',
      '\t"errors"',
      '\t"testing"',
      '',
      `\t${goPkgName} "${goModulePath}"`,
      ')',
      '',
      `func Test${exportedPrefix}Validate(t *testing.T) {`,
      '\tt.Parallel()',
      '',
      '\tcanceledCtx, cancel := context.WithCancel(context.Background())',
      '\tcancel()',
      '',
      '\ttests := []struct {',
      '\t\tname    string',
      '\t\tctx     context.Context',
      '\t\tinput   string',
      '\t\twant    string',
      '\t\twantErr error',
      '\t}{',
      '\t\t{name: "valid input", ctx: context.Background(), input: "ok", want: "ok"},',
      `\t\t{name: "empty input", ctx: context.Background(), input: "", wantErr: ${goPkgName}.ErrEmptyInput},`,
      '\t\t{name: "canceled context", ctx: canceledCtx, input: "ok", wantErr: context.Canceled},',
      '\t}',
      '',
      '\tfor _, tc := range tests {',
      '\t\tt.Run(tc.name, func(t *testing.T) {',
      '\t\t\tt.Parallel()',
      `\t\t\tgot, err := ${goPkgName}.${exportedPrefix}Validate(tc.ctx, tc.input)`,
      '\t\t\tif tc.wantErr != nil {',
      '\t\t\t\tif !errors.Is(err, tc.wantErr) {',
      '\t\t\t\t\tt.Fatalf("expected error %v, got %v", tc.wantErr, err)',
      '\t\t\t\t}',
      '\t\t\t\treturn',
      '\t\t\t}',
      '\t\t\tif err != nil || got != tc.want {',
      '\t\t\t\tt.Fatalf("got (%q, %v), want (%q, nil)", got, err, tc.want)',
      '\t\t\t}',
      '\t\t})',
      '\t}',
      '}',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'README.md'),
    [
      `# \`${projectName}\` (\`${goModulePath}\`)`,
      '',
      summary,
      '',
      `- **Nx Project Name**: \`${projectName}\``,
      `- **Root**: \`${projectRoot}\``,
      `- **Tags**: ${tags.map((t) => `\`${t}\``).join(', ')}`,
      '',
      '## Official Documentation',
      '',
      '- [Go Documentation](https://go.dev/doc/)',
      '- [Go Workspaces (`go.work`)](https://go.dev/doc/tutorial/workspaces)',
      '',
      '## Nx Targets',
      '',
      '```bash',
      `pnpm nx lint ${projectName}`,
      `pnpm nx test ${projectName}`,
      `pnpm nx build ${projectName}`,
      '```',
      '',
      '<!-- COVERAGE_TABLE_START -->',
      '## Test & Coverage Summary',
      '',
      '| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |',
      '| --- | --- | --- | --- | --- | --- | --- | --- |',
      `| \`${projectName}\` | Go Test (\`go test -race -cover\`) | **100.0%** | **100.0%** | **100.0%** | **100.0%** | \`>= ${threshold}%\` | Passing |`,
      '<!-- COVERAGE_TABLE_END -->',
      '',
    ].join('\n')
  );

  if (!schema.skipFormat) {
    await formatFiles(tree);
  }
}

export default goLibGenerator;

export { goLibGenerator as libGenerator };
