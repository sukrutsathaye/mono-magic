import { describe, expect, it } from 'vitest';
import {
  upsertCargoWorkspaceMember,
  upsertGoWorkMember,
} from './workspace-manifests';

describe('upsertGoWorkMember', () => {
  it('creates go.work when null and deduplicates/sorts multi-line and single-line use directives', () => {
    const fresh = upsertGoWorkMember(null, 'libs/utils/go-cache');
    expect(fresh).toContain('go 1.24.3');
    expect(fresh).toContain('\t./libs/utils/go-cache');

    const updatedSingle = upsertGoWorkMember(
      'go 1.24.3\nuse ./libs/utils/go-core\n',
      './apps/api-go-hub'
    );
    expect(updatedSingle).toContain('\t./apps/api-go-hub');
    expect(updatedSingle).toContain('\t./libs/utils/go-core');

    const updatedMulti = upsertGoWorkMember(
      updatedSingle,
      'libs/utils/go-core'
    );
    expect(updatedMulti).toBe(updatedSingle);
  });
});

describe('upsertCargoWorkspaceMember', () => {
  it('creates Cargo.toml when null, skips libs/ covered by glob, and appends apps/ crates idempotently', () => {
    const freshLib = upsertCargoWorkspaceMember(null, 'libs/utils/rs-math');
    expect(freshLib).toContain('"libs/*/rs-*"');
    expect(freshLib).not.toContain('"libs/utils/rs-math"');

    const freshApp = upsertCargoWorkspaceMember(null, 'apps/api-rs-worker');
    expect(freshApp).toContain('"apps/api-rs-worker"');

    const unchangedLib = upsertCargoWorkspaceMember(
      freshLib,
      'libs/utils/rs-tokens'
    );
    expect(unchangedLib).toBe(freshLib);

    const withApp = upsertCargoWorkspaceMember(
      freshLib,
      'apps/api-rs-gateway'
    );
    expect(withApp).toContain('"apps/api-rs-gateway"');
    expect(upsertCargoWorkspaceMember(withApp, 'apps/api-rs-gateway')).toBe(
      withApp
    );
  });
});
