import {
  ConfigurableModuleBuilder,
  type NestDynamicModule,
} from '../core/nest-di.types.js';

/**
 * Injection token for the built OpenAPI 3.1 document.
 */
export const NEST_OPENAPI_DOCUMENT = Symbol.for('mono-magic:nestjs:openapi-document');

/**
 * OpenAPI 3.1 specification document shape produced by {@link OpenApiDocumentBuilder}.
 */
export interface OpenApiDocument {
  readonly openapi: '3.1.0';
  readonly info: {
    readonly title: string;
    readonly description: string;
    readonly version: string;
  };
  readonly servers: ReadonlyArray<{ readonly url: string; readonly description?: string }>;
  readonly tags: ReadonlyArray<{ readonly name: string; readonly description?: string }>;
  readonly components: {
    readonly securitySchemes: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  };
  readonly paths: Readonly<Record<string, unknown>>;
}

/**
 * Fluent OpenAPI document builder modeled after `@nestjs/swagger`'s `DocumentBuilder`.
 */
export class OpenApiDocumentBuilder {
  private title = 'mono-magic API';
  private description = '';
  private version = '1.0.0';
  private readonly servers: Array<{ readonly url: string; readonly description?: string }> = [];
  private readonly tags: Array<{ readonly name: string; readonly description?: string }> = [];
  private readonly securitySchemes: Record<string, Readonly<Record<string, unknown>>> = {};

  public setTitle(title: string): this {
    this.title = title;
    return this;
  }

  public setDescription(description: string): this {
    this.description = description;
    return this;
  }

  public setVersion(version: string): this {
    this.version = version;
    return this;
  }

  public addServer(url: string, description?: string): this {
    this.servers.push({ url, description });
    return this;
  }

  public addTag(name: string, description?: string): this {
    this.tags.push({ name, description });
    return this;
  }

  public addBearerAuth(name = 'bearer'): this {
    this.securitySchemes[name] = {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
    };
    return this;
  }

  public build(): OpenApiDocument {
    return {
      openapi: '3.1.0',
      info: {
        title: this.title,
        description: this.description,
        version: this.version,
      },
      servers: [...this.servers],
      tags: [...this.tags],
      components: {
        securitySchemes: { ...this.securitySchemes },
      },
      paths: {},
    };
  }
}

/**
 * Generates a self-contained Scalar API Reference HTML page pointing at `specUrl`.
 */
export function createScalarReferenceHtml(specUrl: string, title = 'API Reference'): string {
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="utf-8" />',
    `  <title>${title}</title>`,
    '</head>',
    '<body>',
    `  <script id="api-reference" data-url="${specUrl}"></script>`,
    '  <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>',
    '</body>',
    '</html>',
  ].join('\n');
}

/**
 * Configuration options for {@link NestSwaggerModule}.
 */
export interface NestSwaggerOptions {
  readonly document: OpenApiDocument;
  readonly docsPath?: string;
  readonly jsonPath?: string;
}

const swaggerBuilder = new ConfigurableModuleBuilder<NestSwaggerOptions>('swagger');

/**
 * Dynamic NestJS OpenAPI/Swagger + Scalar module.
 */
export class NestSwaggerModule {
  public static forRoot(options: NestSwaggerOptions): NestDynamicModule {
    const normalized: NestSwaggerOptions = {
      docsPath: '/docs',
      jsonPath: '/openapi.json',
      ...options,
    };
    return swaggerBuilder.buildDynamicModule(
      NestSwaggerModule,
      normalized,
      [{ provide: NEST_OPENAPI_DOCUMENT, useValue: normalized.document }],
      [NEST_OPENAPI_DOCUMENT],
    );
  }
}
