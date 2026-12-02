import { describe, expect, it, vi } from 'vitest';
import type {
  DataAccessError,
  IngestionProgressEvent,
  ReflectiveIngestionStatus,
} from '@mono-magic/data-access-ts-interfaces';
import { createFakeService, dataError, fail, okAsync } from '../testing/fake-service.js';
import { IngestionController } from './ingestion.controller.js';

const wiki = { title: 'Black Hole', source: 'wikipedia' as const, query: 'Black hole' };

function setup(status: ReflectiveIngestionStatus = 'pending') {
  let emit: (event: IngestionProgressEvent) => void = () => undefined;
  let emitError: (error: DataAccessError) => void = () => undefined;
  const stop = vi.fn();
  const ingestTopic = vi.fn(() => okAsync({ topicId: 't1', title: 'Black Hole', sourceKind: 'wikipedia' as const, status }));
  const subscribeIngestionEvents = vi.fn(
    (_id: string, listener: (e: IngestionProgressEvent) => void, onError?: (e: DataAccessError) => void) => {
      emit = listener;
      emitError = onError ?? emitError;
      return okAsync(stop);
    },
  );
  const onReady = vi.fn();
  const ingestion = new IngestionController(createFakeService({ ingestTopic, subscribeIngestionEvents }), { onReady });
  return {
    ingestion,
    ingestTopic,
    subscribeIngestionEvents,
    stop,
    onReady,
    emit: (e: Partial<IngestionProgressEvent>) => emit({ topicId: 't1', status: 'scraping', progressPercent: 10, ...e }),
    emitError: (message: string) => emitError(dataError(message)),
  };
}

describe('IngestionController', () => {
  it('validates fields before calling the service', async () => {
    const { ingestion, ingestTopic } = setup();
    await ingestion.submit({ title: ' ', source: 'wikipedia', query: '' });
    expect(ingestion.getState().errors).toEqual({ title: 'Title is required', query: 'Enter an article title or URL' });
    await ingestion.submit({ title: 'Notes', source: 'raw-text', content: '  ' });
    expect(ingestion.getState().errors).toEqual({ content: 'Paste the content to ingest' });
    expect(ingestTopic).not.toHaveBeenCalled();
  });

  it('submits, follows progress until ready and notifies once', async () => {
    const { ingestion, ingestTopic, stop, onReady, emit, emitError } = setup();
    await ingestion.submit({ ...wiki, useLlm: true });
    expect(ingestTopic).toHaveBeenCalledWith({ title: 'Black Hole', sourceKind: 'wikipedia', queryOrUri: 'Black hole', useLlm: true });
    expect(ingestion.getState()).toMatchObject({ loading: false, topicId: 't1', progress: { stage: 'pending', percent: 0 } });

    await ingestion.submit(wiki);
    expect(ingestTopic).toHaveBeenCalledTimes(1);

    emit({ topicId: 'other', status: 'ready', progressPercent: 100 });
    expect(ingestion.getState().progress?.stage).toBe('pending');
    emit({ status: 'extracting', progressPercent: 55, message: 'Keywords' });
    expect(ingestion.getState().progress).toEqual({ stage: 'extracting', percent: 55, message: 'Keywords' });
    emitError('stream dropped');
    expect(ingestion.getState().error).toBe('stream dropped');
    emit({ status: 'ready', progressPercent: 100 });
    expect(stop).toHaveBeenCalledTimes(1);
    expect(onReady).toHaveBeenCalledWith('t1');

    ingestion.reset();
    expect(ingestion.getState()).toEqual({ loading: false });
    expect(stop).toHaveBeenCalledTimes(1);
  });

  it('stops on failure without notifying, and on dispose', async () => {
    const failed = setup();
    await failed.ingestion.submit(wiki);
    failed.emit({ status: 'failed', progressPercent: 20, message: 'No article' });
    expect(failed.ingestion.getState().progress).toMatchObject({ stage: 'failed', message: 'No article' });
    expect(failed.stop).toHaveBeenCalledTimes(1);
    expect(failed.onReady).not.toHaveBeenCalled();

    const disposed = setup();
    await disposed.ingestion.submit(wiki);
    disposed.ingestion.dispose();
    expect(disposed.stop).toHaveBeenCalledTimes(1);
  });

  it('handles jobs accepted in a terminal state without subscribing', async () => {
    const ready = setup('ready');
    await ready.ingestion.submit(wiki);
    expect(ready.subscribeIngestionEvents).not.toHaveBeenCalled();
    expect(ready.onReady).toHaveBeenCalledWith('t1');

    const failed = setup('failed');
    await failed.ingestion.submit(wiki);
    expect(failed.onReady).not.toHaveBeenCalled();
  });

  it('reports service errors on the form and subscription errors on the state', async () => {
    const rejected = new IngestionController(createFakeService({ ingestTopic: () => fail('quota exceeded') }));
    await rejected.submit(wiki);
    expect(rejected.getState()).toMatchObject({ loading: false, error: 'quota exceeded', errors: { form: 'quota exceeded' } });

    const noStream = new IngestionController(
      createFakeService({
        ingestTopic: () => okAsync({ topicId: 't1', title: 'T', sourceKind: 'wikipedia' as const, status: 'pending' as const }),
        subscribeIngestionEvents: () => fail('sse unavailable'),
      }),
    );
    await noStream.submit(wiki);
    expect(noStream.getState()).toMatchObject({ topicId: 't1', error: 'sse unavailable' });
  });

  it('drops a job reset while it was being accepted or subscribed', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const slowAccept = setup();
    slowAccept.ingestTopic.mockImplementationOnce(async () => {
      await gate;
      return okAsync({ topicId: 't1', title: 'T', sourceKind: 'wikipedia' as const, status: 'pending' as const });
    });
    const pending = slowAccept.ingestion.submit(wiki);
    slowAccept.ingestion.reset();
    release();
    await pending;
    expect(slowAccept.ingestion.getState()).toEqual({ loading: false });
    expect(slowAccept.subscribeIngestionEvents).not.toHaveBeenCalled();

    const fastFinish = setup();
    fastFinish.subscribeIngestionEvents.mockImplementationOnce((_id, listener) => {
      listener({ topicId: 't1', status: 'ready', progressPercent: 100 });
      return okAsync(fastFinish.stop);
    });
    await fastFinish.ingestion.submit(wiki);
    expect(fastFinish.stop).toHaveBeenCalledTimes(1);
    expect(fastFinish.ingestion.getState().progress?.stage).toBe('ready');

    let releaseSub!: () => void;
    const subGate = new Promise<void>((r) => (releaseSub = r));
    const slowSub = setup();
    slowSub.subscribeIngestionEvents.mockImplementationOnce(async () => {
      await subGate;
      return okAsync(slowSub.stop);
    });
    const subscribing = slowSub.ingestion.submit(wiki);
    await vi.waitFor(() => expect(slowSub.subscribeIngestionEvents).toHaveBeenCalled());
    slowSub.ingestion.reset();
    releaseSub();
    await subscribing;
    expect(slowSub.stop).toHaveBeenCalledTimes(1);
    expect(slowSub.ingestion.getState()).toEqual({ loading: false });
  });

  it('ignores stream errors and subscription failures of a job reset meanwhile', async () => {
    const stale = setup();
    await stale.ingestion.submit(wiki);
    stale.ingestion.reset();
    stale.emitError('late error');
    expect(stale.ingestion.getState()).toEqual({ loading: false });

    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const failing = setup();
    failing.subscribeIngestionEvents.mockImplementationOnce(async () => {
      await gate;
      return fail('sse unavailable');
    });
    const pending = failing.ingestion.submit(wiki);
    await vi.waitFor(() => expect(failing.subscribeIngestionEvents).toHaveBeenCalled());
    failing.ingestion.reset();
    release();
    await pending;
    expect(failing.ingestion.getState()).toEqual({ loading: false });
  });
});
