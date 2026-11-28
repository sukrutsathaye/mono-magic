import {
  addProjectConfiguration,
  formatFiles,
  joinPathFragments,
  names,
  type Tree,
} from '@nx/devkit';
import { buildCanonicalTags, normalizeProjectSlug } from '@mm/devkit';
import type { ProtoLibGeneratorSchema } from './schema';

/**
 * Scaffolds a `buf` Protobuf wire-contract library under `libs/<domain>/proto-<slug>`
 * with `buf.yaml`, `buf.gen.yaml`, leading-commented `.proto` definitions, and
 * `lint`, `breaking`, and `generate` Nx targets.
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied Protobuf library generator options.
 */
export async function protoLibGenerator(
  tree: Tree,
  schema: ProtoLibGeneratorSchema
): Promise<void> {
  const domain = schema.domain ?? 'data-access';
  const slug = normalizeProjectSlug(schema.name, 'proto');
  const projectName = `proto-${slug}`;
  const projectRoot = joinPathFragments('libs', domain, projectName);
  const protoPkg = slug.replace(/-/g, '_');
  const msgPrefix = names(slug).className;

  const tags = buildCanonicalTags({
    scope: domain,
    type: 'interfaces',
    lang: 'proto',
    extraTags: schema.tags,
  });

  addProjectConfiguration(tree, projectName, {
    root: projectRoot,
    projectType: 'library',
    sourceRoot: joinPathFragments(projectRoot, 'proto'),
    tags: [...tags],
    targets: {
      lint: {
        executor: 'nx:run-commands',
        cache: true,
        inputs: ['{projectRoot}/buf.yaml', '{projectRoot}/proto/**/*.proto'],
        options: {
          cwd: projectRoot,
          command: 'pnpm exec buf lint',
        },
      },
      breaking: {
        executor: 'nx:run-commands',
        options: {
          cwd: projectRoot,
          command: `pnpm exec buf breaking --against "../../../.git#ref=origin/main,subdir=${projectRoot}"`,
        },
      },
      generate: {
        executor: 'nx:run-commands',
        cache: true,
        inputs: [
          '{projectRoot}/buf.yaml',
          '{projectRoot}/buf.gen.yaml',
          '{projectRoot}/proto/**/*.proto',
        ],
        outputs: ['{projectRoot}/generated'],
        options: {
          cwd: projectRoot,
          command: 'pnpm exec buf generate',
        },
      },
    },
  });

  tree.write(
    joinPathFragments(projectRoot, 'buf.yaml'),
    [
      'version: v2',
      'modules:',
      '  - path: proto',
      'lint:',
      '  use:',
      '    - STANDARD',
      'breaking:',
      '  use:',
      '    - FILE',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'buf.gen.yaml'),
    [
      'version: v2',
      'plugins:',
      '  - local: protoc-gen-es',
      '    out: generated/ts',
      '    opt: target=ts',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, `proto/monomagic/${protoPkg}/v1/${protoPkg}.proto`),
    [
      'syntax = "proto3";',
      '',
      `package monomagic.${protoPkg}.v1;`,
      '',
      `// Canonical envelope for ${msgPrefix} wire messages.`,
      `message ${msgPrefix}Record {`,
      '  // Unique entity identifier.',
      '  string id = 1;',
      '}',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'README.md'),
    `# \`${projectName}\`\n\nBuf v2 Protobuf wire-contract module under \`${projectRoot}\`.\n`
  );

  if (!schema.skipFormat) {
    await formatFiles(tree);
  }
}

export default protoLibGenerator;

export { protoLibGenerator as libGenerator };
