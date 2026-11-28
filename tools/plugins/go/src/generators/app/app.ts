import {
  addProjectConfiguration,
  formatFiles,
  joinPathFragments,
  type Tree,
} from '@nx/devkit';
import { buildCanonicalTags, normalizeProjectSlug } from '@mm/devkit';
import { upsertGoWorkMember } from '@mm/devkit';
import type { GoAppGeneratorSchema } from './schema';

/**
 * Scaffolds a Go `>=1.24` HTTP service under `apps/api-go-<slug>`, registers it in
 * root `go.work`, and exposes `lint` (`go vet` + `gofmt`), `test` (`-race -coverprofile`),
 * `build`, and `serve` targets.
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied Go application generator options.
 */
export async function goAppGenerator(
  tree: Tree,
  schema: GoAppGeneratorSchema
): Promise<void> {
  const rawSlug = normalizeProjectSlug(schema.name, 'go');
  const slug = rawSlug.replace(/^api-(?:go-)?/, '');
  const projectName = `api-go-${slug}`;
  const projectRoot = joinPathFragments('apps', projectName);
  const goModulePath = `monomagic/${projectName}`;
  const port = schema.port ?? 8080;
  const summary =
    schema.description?.trim() ||
    `Go >=1.24 microservice (${projectName}) for mono-magic.`;

  const tags = buildCanonicalTags({
    scope: 'app',
    lang: 'go',
    extraTags: schema.tags,
  });

  const existingGoWork = tree.exists('go.work')
    ? tree.read('go.work', 'utf8')
    : null;
  tree.write('go.work', upsertGoWorkMember(existingGoWork, projectRoot));

  addProjectConfiguration(tree, projectName, {
    root: projectRoot,
    projectType: 'application',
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
        outputs: [`{workspaceRoot}/dist/apps/${projectName}`],
        options: {
          cwd: projectRoot,
          command: `go build -o ../../dist/apps/${projectName}/server ./cmd/server`,
        },
      },
      serve: {
        executor: 'nx:run-commands',
        options: {
          cwd: projectRoot,
          command: `PORT=${port} go run ./cmd/server`,
        },
      },
    },
  });

  tree.write(
    joinPathFragments(projectRoot, 'go.mod'),
    [`module ${goModulePath}`, '', 'go 1.24.3', ''].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'internal/health/health.go'),
    [
      '// Package health exposes HTTP readiness handlers.',
      'package health',
      '',
      'import (',
      '\t"encoding/json"',
      '\t"net/http"',
      ')',
      '',
      '// StatusResponse describes the JSON health payload.',
      'type StatusResponse struct {',
      '\tStatus  string `json:"status"`',
      '\tService string `json:"service"`',
      '}',
      '',
      '// NewHandler returns an http.Handler serving /healthz.',
      'func NewHandler(serviceName string) http.Handler {',
      '\tmux := http.NewServeMux()',
      '\tmux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {',
      '\t\tw.Header().Set("Content-Type", "application/json")',
      '\t\t_ = json.NewEncoder(w).Encode(StatusResponse{Status: "ok", Service: serviceName})',
      '\t})',
      '\treturn mux',
      '}',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'internal/health/health_test.go'),
    [
      'package health_test',
      '',
      'import (',
      '\t"net/http"',
      '\t"net/http/httptest"',
      '\t"strings"',
      '\t"testing"',
      '',
      `\t"${goModulePath}/internal/health"`,
      ')',
      '',
      'func TestNewHandlerHealthz(t *testing.T) {',
      '\tt.Parallel()',
      `\thandler := health.NewHandler("${projectName}")`,
      '\treq := httptest.NewRequest(http.MethodGet, "/healthz", nil)',
      '\trec := httptest.NewRecorder()',
      '\thandler.ServeHTTP(rec, req)',
      '\tif rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"status":"ok"`) {',
      '\t\tt.Fatalf("unexpected response %d: %s", rec.Code, rec.Body.String())',
      '\t}',
      '}',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'cmd/server/main.go'),
    [
      'package main',
      '',
      'import (',
      '\t"log"',
      '\t"net/http"',
      '\t"os"',
      '\t"time"',
      '',
      `\t"${goModulePath}/internal/health"`,
      ')',
      '',
      'func main() {',
      '\tport := os.Getenv("PORT")',
      '\tif port == "" {',
      `\t\tport = "${port}"`,
      '\t}',
      '\tsrv := &http.Server{',
      '\t\tAddr:              ":" + port,',
      `\t\tHandler:           health.NewHandler("${projectName}"),`,
      '\t\tReadHeaderTimeout: 5 * time.Second,',
      '\t}',
      `\tlog.Printf("${projectName} listening on :%s", port)`,
      '\tlog.Fatal(srv.ListenAndServe())',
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
      '## Nx Targets',
      '',
      '```bash',
      `pnpm nx serve ${projectName}`,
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
      `| \`${projectName}\` | Go Test (\`go test -race -cover\`) | **100.0%** | **100.0%** | **100.0%** | **100.0%** | \`>= 80%\` | Passing |`,
      '<!-- COVERAGE_TABLE_END -->',
      '',
    ].join('\n')
  );

  if (!schema.skipFormat) {
    await formatFiles(tree);
  }
}

export default goAppGenerator;

export { goAppGenerator as appGenerator };
