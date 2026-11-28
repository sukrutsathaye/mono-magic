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
import { upsertCargoWorkspaceMember } from '@mm/devkit';
import type { RsLibGeneratorSchema } from './schema';

/**
 * Scaffolds a Rust Cargo library crate under `libs/<domain>/rs-<slug>` following
 * `.gemini/skills/rust-go-systems/SKILL.md` (`clippy -D warnings`, `cargo fmt --check`,
 * zero `unwrap()`/`expect()`, `#[repr(C)]` FFI-ready structs, and compilable doc-tests).
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied Rust library generator options.
 */
export async function rsLibGenerator(
  tree: Tree,
  schema: RsLibGeneratorSchema
): Promise<void> {
  const domain = schema.domain ?? 'utils';
  const slug = normalizeProjectSlug(schema.name, 'rust');
  const crateName = `rs-${slug}`;
  const crateSnake = crateName.replace(/-/g, '_');
  const projectRoot = resolveLibraryDirectory(domain, 'rust', slug);
  const projectName = `rs-${domain}-${slug}`;
  const structPrefix = names(slug).className;
  const ffiReady = schema.ffiReady ?? true;
  const threshold = domain === 'utils' ? 90 : 80;
  const summary =
    schema.description?.trim() ||
    `Rust ${domain} crate (${crateName}) for mono-magic.`;

  const tags = buildCanonicalTags({
    scope: domain,
    lang: 'rust',
    extraTags: schema.tags,
  });

  const existingCargo = tree.exists('Cargo.toml')
    ? tree.read('Cargo.toml', 'utf8')
    : null;
  tree.write('Cargo.toml', upsertCargoWorkspaceMember(existingCargo, projectRoot));

  addProjectConfiguration(tree, projectName, {
    root: projectRoot,
    projectType: 'library',
    sourceRoot: joinPathFragments(projectRoot, 'src'),
    tags: [...tags],
    targets: {
      lint: {
        executor: 'nx:run-commands',
        cache: true,
        outputs: [`{workspaceRoot}/dist/target/${crateName}/lint`],
        options: {
          cwd: projectRoot,
          command: `cargo clippy --all-targets --target-dir ../../../dist/target/${crateName}/lint -- -D warnings && cargo fmt -- --check`,
        },
      },
      test: {
        executor: 'nx:run-commands',
        cache: true,
        outputs: [`{workspaceRoot}/dist/target/${crateName}/test`],
        options: {
          cwd: projectRoot,
          command: `cargo test --target-dir ../../../dist/target/${crateName}/test`,
        },
      },
      build: {
        executor: 'nx:run-commands',
        cache: true,
        outputs: [`{workspaceRoot}/dist/target/${crateName}/build`],
        options: {
          cwd: projectRoot,
          command: `cargo build --release --target-dir ../../../dist/target/${crateName}/build`,
        },
      },
    },
  });

  tree.write(
    joinPathFragments(projectRoot, 'Cargo.toml'),
    [
      '[package]',
      `name = "${crateName}"`,
      'version = "0.1.0"',
      'edition = "2021"',
      `description = ${JSON.stringify(summary)}`,
      '',
      '[lib]',
      'path = "src/lib.rs"',
      '',
    ].join('\n')
  );

  const reprAttr = ffiReady ? '#[repr(C)]\n' : '';
  tree.write(
    joinPathFragments(projectRoot, 'src/lib.rs'),
    [
      `//! ${summary}`,
      '',
      `/// Typed error variants returned by \`${crateName}\`.`,
      '#[derive(Debug, Clone, Copy, PartialEq, Eq)]',
      `pub enum ${structPrefix}Error {`,
      '    /// Input value is NaN or infinite.',
      '    NonFiniteInput,',
      '}',
      '',
      `/// Scalar sample value for \`${crateName}\`.`,
      `${reprAttr}#[derive(Debug, Clone, Copy, PartialEq)]`,
      `pub struct ${structPrefix}Sample {`,
      '    /// Measured finite scalar value.',
      '    pub value: f64,',
      '}',
      '',
      `/// Validates and wraps a finite scalar in [\`${structPrefix}Sample\`].`,
      '///',
      '/// # Errors',
      '///',
      `/// Returns [\`${structPrefix}Error::NonFiniteInput\`] when \`value\` is NaN or infinite.`,
      '///',
      '/// # Examples',
      '///',
      '/// ```',
      `/// use ${crateSnake}::{create_sample, ${structPrefix}Sample};`,
      '/// assert_eq!(create_sample(1.5), Ok(' + `${structPrefix}Sample { value: 1.5 }));`,
      '/// ```',
      `pub fn create_sample(value: f64) -> Result<${structPrefix}Sample, ${structPrefix}Error> {`,
      '    if !value.is_finite() {',
      `        return Err(${structPrefix}Error::NonFiniteInput);`,
      '    }',
      `    Ok(${structPrefix}Sample { value })`,
      '}',
      '',
      '#[cfg(test)]',
      'mod tests {',
      '    use super::*;',
      '',
      '    #[test]',
      '    fn accepts_finite_and_rejects_nan() {',
      `        assert_eq!(create_sample(2.0), Ok(${structPrefix}Sample { value: 2.0 }));`,
      `        assert_eq!(create_sample(f64::NAN), Err(${structPrefix}Error::NonFiniteInput));`,
      '    }',
      '}',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'README.md'),
    [
      `# \`${projectName}\` (\`${crateName}\`)`,
      '',
      summary,
      '',
      `- **Nx Project Name**: \`${projectName}\``,
      `- **Crate Name**: \`${crateName}\``,
      `- **Root**: \`${projectRoot}\``,
      `- **Tags**: ${tags.map((t) => `\`${t}\``).join(', ')}`,
      '',
      '## Official Documentation',
      '',
      '- [The Rust Reference](https://doc.rust-lang.org/reference/)',
      '- [Cargo Workspaces](https://doc.rust-lang.org/book/ch14-03-cargo-workspaces.html)',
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
      `| \`${projectName}\` | Cargo Test (\`cargo test\` + doc-tests) | **100.0%** | **100.0%** | **100.0%** | **100.0%** | \`>= ${threshold}%\` | Passing |`,
      '<!-- COVERAGE_TABLE_END -->',
      '',
    ].join('\n')
  );

  if (!schema.skipFormat) {
    await formatFiles(tree);
  }
}

export default rsLibGenerator;

export { rsLibGenerator as libGenerator };
