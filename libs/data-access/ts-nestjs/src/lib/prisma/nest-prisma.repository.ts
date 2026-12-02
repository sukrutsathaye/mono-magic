import { randomUUID } from 'node:crypto';
import {
  BaseDataRepository,
  type DataAccessError,
  type FilterSpec,
  type IDataRepository,
  type PaginatedResult,
  type QuerySpec,
} from '@mono-magic/data-access-ts-interfaces';
import { err, ok, type Result } from '@mono-magic/utils-ts-core';
import {
  ConfigurableModuleBuilder,
  type NestAsyncModuleOptions,
  type NestDynamicModule,
} from '../core/nest-di.types.js';
import { mapNestError } from '../core/nest-health-otel.js';

/**
 * Injection token for a NestJS Prisma/TypeORM database client.
 */
export const NEST_PRISMA_CLIENT = Symbol.for('mono-magic:nestjs:prisma-client');

/**
 * Minimal structural Prisma/TypeORM delegate contract for entity persistence.
 */
export interface PrismaModelDelegateLike<TEntity extends { readonly id: TId }, TId = string> {
  findUnique(args: { readonly where: { readonly id: TId } }): Promise<TEntity | null>;
  findMany(args?: {
    readonly where?: ReadonlyArray<FilterSpec<TEntity>>;
    readonly orderBy?: ReadonlyArray<{
      readonly field: keyof TEntity;
      readonly direction: 'asc' | 'desc';
    }>;
    readonly skip?: number;
    readonly take?: number;
  }): Promise<ReadonlyArray<TEntity>>;
  count(args?: { readonly where?: ReadonlyArray<FilterSpec<TEntity>> }): Promise<number>;
  create(args: { readonly data: TEntity }): Promise<TEntity>;
  update(args: {
    readonly where: { readonly id: TId };
    readonly data: Partial<TEntity>;
  }): Promise<TEntity>;
  delete(args: { readonly where: { readonly id: TId } }): Promise<TEntity>;
  snapshot?(): ReadonlyMap<TId, TEntity>;
  restore?(snapshot: ReadonlyMap<TId, TEntity>): void;
}

function matchesFilter<TEntity>(row: TEntity, filter: FilterSpec<TEntity>): boolean {
  const actual = row[filter.field];
  switch (filter.operator) {
    case 'eq':
      return actual === filter.value;
    case 'neq':
      return actual !== filter.value;
    case 'in':
      return Array.isArray(filter.value) && filter.value.includes(actual);
    case 'gt':
      return Number(actual) > Number(filter.value);
    case 'gte':
      return Number(actual) >= Number(filter.value);
    case 'lt':
      return Number(actual) < Number(filter.value);
    case 'lte':
      return Number(actual) <= Number(filter.value);
    case 'contains':
      return String(actual ?? '')
        .toLowerCase()
        .includes(String(filter.value ?? '').toLowerCase());
  }
}

/**
 * Deterministic in-memory {@link PrismaModelDelegateLike} for hermetic unit and
 * Liskov contract compliance tests without a live PostgreSQL instance.
 */
export class InMemoryPrismaDelegate<TEntity extends { readonly id: TId }, TId = string>
  implements PrismaModelDelegateLike<TEntity, TId>
{
  private readonly rows = new Map<TId, TEntity>();

  public async findUnique(args: { readonly where: { readonly id: TId } }): Promise<TEntity | null> {
    const found = this.rows.get(args.where.id);
    return found ? { ...found } : null;
  }

  public async findMany(args?: {
    readonly where?: ReadonlyArray<FilterSpec<TEntity>>;
    readonly orderBy?: ReadonlyArray<{
      readonly field: keyof TEntity;
      readonly direction: 'asc' | 'desc';
    }>;
    readonly skip?: number;
    readonly take?: number;
  }): Promise<ReadonlyArray<TEntity>> {
    let result = Array.from(this.rows.values()).map((r) => ({ ...r }));
    if (args?.where && args.where.length > 0) {
      result = result.filter((row) => args.where!.every((f) => matchesFilter(row, f)));
    }
    if (args?.orderBy && args.orderBy.length > 0) {
      for (let i = args.orderBy.length - 1; i >= 0; i -= 1) {
        const sort = args.orderBy[i];
        result.sort((a, b) => {
          const av = a[sort.field];
          const bv = b[sort.field];
          if (av === bv) return 0;
          const cmp = av > bv ? 1 : -1;
          return sort.direction === 'asc' ? cmp : -cmp;
        });
      }
    }
    const skip = args?.skip ?? 0;
    const sliced = result.slice(skip, args?.take !== undefined ? skip + args.take : undefined);
    return sliced;
  }

  public async count(args?: {
    readonly where?: ReadonlyArray<FilterSpec<TEntity>>;
  }): Promise<number> {
    if (!args?.where || args.where.length === 0) {
      return this.rows.size;
    }
    return Array.from(this.rows.values()).filter((row) =>
      args.where!.every((f) => matchesFilter(row, f)),
    ).length;
  }

  public async create(args: { readonly data: TEntity }): Promise<TEntity> {
    if (this.rows.has(args.data.id)) {
      throw new Error(`Unique constraint conflict for id "${String(args.data.id)}"`);
    }
    const copy = { ...args.data };
    this.rows.set(copy.id, copy);
    return { ...copy };
  }

  public async update(args: {
    readonly where: { readonly id: TId };
    readonly data: Partial<TEntity>;
  }): Promise<TEntity> {
    const existing = this.rows.get(args.where.id);
    if (!existing) {
      throw new Error(`Record not found (P2025) for id "${String(args.where.id)}"`);
    }
    const merged = { ...existing, ...args.data, id: existing.id } as TEntity;
    this.rows.set(existing.id, merged);
    return { ...merged };
  }

  public async delete(args: { readonly where: { readonly id: TId } }): Promise<TEntity> {
    const existing = this.rows.get(args.where.id);
    if (!existing) {
      throw new Error(`Record not found (P2025) for id "${String(args.where.id)}"`);
    }
    this.rows.delete(args.where.id);
    return { ...existing };
  }

  public snapshot(): ReadonlyMap<TId, TEntity> {
    const copy = new Map<TId, TEntity>();
    for (const [k, v] of this.rows.entries()) {
      copy.set(k, { ...v });
    }
    return copy;
  }

  public restore(snapshot: ReadonlyMap<TId, TEntity>): void {
    this.rows.clear();
    for (const [k, v] of snapshot.entries()) {
      this.rows.set(k, { ...v });
    }
  }
}

/**
 * NestJS Prisma/TypeORM repository adapter implementing {@link BaseDataRepository} (`IDataRepository`).
 */
export class NestPrismaRepository<
  TEntity extends { readonly id: TId },
  TId = string,
> extends BaseDataRepository<TEntity, TId> {
  private readonly delegate: PrismaModelDelegateLike<TEntity, TId>;
  private readonly modelName: string;

  public constructor(delegate: PrismaModelDelegateLike<TEntity, TId>, modelName = 'entity') {
    super();
    this.delegate = delegate;
    this.modelName = modelName;
  }

  public async findById(id: TId): Promise<Result<TEntity | null, DataAccessError>> {
    try {
      const found = await this.delegate.findUnique({ where: { id } });
      return ok(found);
    } catch (error) {
      return err(mapNestError(error, `Prisma findById failed for ${this.modelName}`, 'nestjs-prisma'));
    }
  }

  public async findMany(
    query?: QuerySpec<TEntity>,
  ): Promise<Result<PaginatedResult<TEntity>, DataAccessError>> {
    try {
      const where = query?.filters;
      const orderBy = query?.sorts;
      const skip = query?.offset ?? 0;
      const take = query?.limit;
      const [items, total] = await Promise.all([
        this.delegate.findMany({ where, orderBy, skip, take }),
        this.delegate.count({ where }),
      ]);
      const hasMore = skip + items.length < total;
      return ok({
        items,
        total,
        hasMore,
        nextCursor: hasMore ? String(skip + items.length) : undefined,
      });
    } catch (error) {
      return err(mapNestError(error, `Prisma findMany failed for ${this.modelName}`, 'nestjs-prisma'));
    }
  }

  public async create(
    entity: Omit<TEntity, 'id'> & { readonly id?: TId },
  ): Promise<Result<TEntity, DataAccessError>> {
    try {
      const id = (entity.id ?? (randomUUID() as unknown as TId)) as TId;
      const data = { ...entity, id } as TEntity;
      const created = await this.delegate.create({ data });
      return ok(created);
    } catch (error) {
      return err(mapNestError(error, `Prisma create failed for ${this.modelName}`, 'nestjs-prisma'));
    }
  }

  public async update(
    id: TId,
    patch: Partial<TEntity>,
  ): Promise<Result<TEntity, DataAccessError>> {
    try {
      const updated = await this.delegate.update({ where: { id }, data: patch });
      return ok(updated);
    } catch (error) {
      return err(mapNestError(error, `Prisma update failed for ${this.modelName}`, 'nestjs-prisma'));
    }
  }

  public async delete(id: TId): Promise<Result<void, DataAccessError>> {
    try {
      await this.delegate.delete({ where: { id } });
      return ok(undefined);
    } catch (error) {
      return err(mapNestError(error, `Prisma delete failed for ${this.modelName}`, 'nestjs-prisma'));
    }
  }

  public override async transaction<TResult>(
    work: (repo: IDataRepository<TEntity, TId>) => Promise<Result<TResult, DataAccessError>>,
  ): Promise<Result<TResult, DataAccessError>> {
    const snap = this.delegate.snapshot?.();
    try {
      const outcome = await work(this);
      if (!outcome.ok && snap && this.delegate.restore) {
        this.delegate.restore(snap);
      }
      return outcome;
    } catch (error) {
      if (snap && this.delegate.restore) {
        this.delegate.restore(snap);
      }
      return err(
        mapNestError(error, `Prisma transaction failed for ${this.modelName}`, 'nestjs-prisma'),
      );
    }
  }
}

/**
 * Configuration options for {@link NestPrismaModule}.
 */
export interface NestPrismaOptions {
  readonly databaseUrl: string;
  readonly logQueries?: boolean;
}

const prismaBuilder = new ConfigurableModuleBuilder<NestPrismaOptions>('prisma');

/**
 * Dynamic NestJS Prisma module registering database configuration and client token.
 */
export class NestPrismaModule {
  public static forRoot(options: NestPrismaOptions, client?: unknown): NestDynamicModule {
    return prismaBuilder.buildDynamicModule(
      NestPrismaModule,
      options,
      client !== undefined ? [{ provide: NEST_PRISMA_CLIENT, useValue: client }] : [],
      client !== undefined ? [NEST_PRISMA_CLIENT] : [],
    );
  }

  public static forRootAsync(options: NestAsyncModuleOptions<NestPrismaOptions>): NestDynamicModule {
    return prismaBuilder.buildAsyncDynamicModule(NestPrismaModule, options);
  }
}
