import {
  ConfigurableModuleBuilder,
  type NestAsyncModuleOptions,
  type NestDynamicModule,
} from '../core/nest-di.types.js';

/**
 * Injection tokens for {@link NestGraphQLModule}.
 */
export const NEST_GRAPHQL_OPTIONS = Symbol.for('mono-magic:nestjs:graphql-options');
export const NEST_GRAPHQL_RESOLVERS = Symbol.for('mono-magic:nestjs:graphql-resolvers');

/**
 * Configuration options modeled after `@nestjs/graphql` `GqlModuleOptions`.
 */
export interface NestGraphQLOptions {
  /** Path for code-first SDL output, or `true` for in-memory schema generation. */
  readonly autoSchemaFile: string | boolean;
  /** Enables interactive GraphQL Playground / Apollo Sandbox. */
  readonly playground?: boolean;
  /** Sorts generated GraphQL SDL alphabetically. */
  readonly sortSchema?: boolean;
  /** Optional HTTP route path (defaults to `'/graphql'`). */
  readonly path?: string;
}

/**
 * Resolver descriptor registered in {@link GraphQLResolverRegistry}.
 */
export interface GraphQLResolverDescriptor {
  readonly typeName: string;
  readonly fieldName: string;
  readonly resolve: (args: Readonly<Record<string, unknown>>) => Promise<unknown> | unknown;
}

/**
 * Lightweight code-first resolver registry for testing and composing GraphQL schemas.
 */
export class GraphQLResolverRegistry {
  private readonly resolvers = new Map<string, GraphQLResolverDescriptor>();

  public register(descriptor: GraphQLResolverDescriptor): this {
    this.resolvers.set(`${descriptor.typeName}.${descriptor.fieldName}`, descriptor);
    return this;
  }

  public get(typeName: string, fieldName: string): GraphQLResolverDescriptor | undefined {
    return this.resolvers.get(`${typeName}.${fieldName}`);
  }

  public listFields(): ReadonlyArray<string> {
    return Array.from(this.resolvers.keys()).sort();
  }
}

const graphqlBuilder = new ConfigurableModuleBuilder<NestGraphQLOptions>('graphql');

/**
 * Dynamic NestJS GraphQL module modeled after `@nestjs/graphql`'s `GraphQLModule`.
 */
export class NestGraphQLModule {
  public static forRoot(options: NestGraphQLOptions): NestDynamicModule {
    const normalized: NestGraphQLOptions = {
      path: '/graphql',
      playground: false,
      sortSchema: true,
      ...options,
    };
    const registry = new GraphQLResolverRegistry();
    return graphqlBuilder.buildDynamicModule(
      NestGraphQLModule,
      normalized,
      [
        { provide: NEST_GRAPHQL_OPTIONS, useValue: normalized },
        { provide: NEST_GRAPHQL_RESOLVERS, useValue: registry },
      ],
      [NEST_GRAPHQL_OPTIONS, NEST_GRAPHQL_RESOLVERS],
    );
  }

  public static forRootAsync(
    options: NestAsyncModuleOptions<NestGraphQLOptions>,
  ): NestDynamicModule {
    const optsToken = graphqlBuilder.getOptionsToken();
    return graphqlBuilder.buildAsyncDynamicModule(
      NestGraphQLModule,
      options,
      [
        {
          provide: NEST_GRAPHQL_OPTIONS,
          inject: [optsToken],
          useFactory: (resolved) => ({
            path: '/graphql',
            playground: false,
            sortSchema: true,
            ...(resolved as NestGraphQLOptions),
          }),
        },
        {
          provide: NEST_GRAPHQL_RESOLVERS,
          useValue: new GraphQLResolverRegistry(),
        },
      ],
      [NEST_GRAPHQL_OPTIONS, NEST_GRAPHQL_RESOLVERS],
    );
  }
}
