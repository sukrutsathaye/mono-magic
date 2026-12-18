import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import openapiTS, { astToString, COMMENT_HEADER } from 'openapi-typescript';
import { describe, expect, it } from 'vitest';

const specUrl = new URL(
  '../../../../../apps/api-reflective-learning/openapi.json',
  import.meta.url,
);
const generatedPath = fileURLToPath(
  new URL('./generated/reflective-api.openapi.ts', import.meta.url),
);

describe('generated OpenAPI types', () => {
  it('match the committed api-reflective-learning spec', async () => {
    const ast = await openapiTS(specUrl, { immutable: true, defaultNonNullable: false });
    const expected = COMMENT_HEADER + astToString(ast);
    expect(
      readFileSync(generatedPath, 'utf-8'),
      'Stale types. Run: pnpm nx run data-access-ts-reflective-api:openapi-types',
    ).toBe(expected);
  });
});
