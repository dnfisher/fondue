/**
 * GraphQL service for querying Frontify API
 * Handles queries for brands, libraries, and metadata schemas
 */

import { GraphQLClient } from 'graphql-request';
import type {
  Brand,
  Library,
  MetadataSchema,
  PaginatedResponse,
  APIResponse,
} from '../types';

// GraphQL client singleton
let client: GraphQLClient | null = null;

/**
 * Initialize the GraphQL client with API endpoint and token
 */
export function initializeGraphQLClient(endpoint: string, token: string): void {
  client = new GraphQLClient(endpoint, {
    headers: {
      authorization: `Bearer ${token}`,
    },
  });
}

/**
 * Get the current GraphQL client instance
 */
function getClient(): GraphQLClient {
  if (!client) {
    throw new Error('GraphQL client not initialized. Call initializeGraphQLClient first.');
  }
  return client;
}

// GraphQL Queries

const BRANDS_QUERY = `
  query GetBrands($first: Int!, $after: String) {
    brands(first: $first, after: $after) {
      nodes {
        id
        name
        description
      }
      pageInfo {
        hasNextPage
        endCursor
      }
      totalCount
    }
  }
`;

const LIBRARIES_QUERY = `
  query GetLibraries($brandId: ID!, $first: Int!, $after: String) {
    brand(id: $brandId) {
      libraries(first: $first, after: $after) {
        nodes {
          id
          name
          description
        }
        pageInfo {
          hasNextPage
          endCursor
        }
        totalCount
      }
    }
  }
`;

const METADATA_SCHEMAS_QUERY = `
  query GetMetadataSchemas($libraryId: ID!, $first: Int!, $after: String) {
    library(id: $libraryId) {
      metadataSchemas(first: $first, after: $after) {
        nodes {
          id
          name
          description
          fields {
            id
            name
            type
            description
            required
            defaultValue
            options {
              id
              value
              label
            }
          }
        }
        pageInfo {
          hasNextPage
          endCursor
        }
        totalCount
      }
    }
  }
`;

const CREATE_METADATA_SCHEMA_MUTATION = `
  mutation CreateMetadataSchema($input: CreateMetadataSchemaInput!) {
    createMetadataSchema(input: $input) {
      metadataSchema {
        id
        name
        description
        fields {
          id
          name
          type
          description
          required
          defaultValue
          options {
            id
            value
            label
          }
        }
      }
    }
  }
`;

/**
 * Fetch all brands with pagination support
 */
export async function fetchBrands(
  pageSize: number = 50,
  cursor?: string
): Promise<PaginatedResponse<Brand>> {
  const client = getClient();

  try {
    const response = await client.request<{
      brands: PaginatedResponse<Brand>;
    }>(BRANDS_QUERY, {
      first: pageSize,
      after: cursor,
    });

    return response.brands;
  } catch (error) {
    console.error('Error fetching brands:', error);
    throw new Error('Failed to fetch brands');
  }
}

/**
 * Fetch all brands with automatic pagination
 */
export async function fetchAllBrands(): Promise<Brand[]> {
  let allBrands: Brand[] = [];
  let hasMore = true;
  let cursor: string | undefined;

  while (hasMore) {
    const response = await fetchBrands(50, cursor);
    allBrands = [...allBrands, ...response.nodes];
    hasMore = response.pageInfo.hasNextPage;
    cursor = response.pageInfo.endCursor;
  }

  return allBrands;
}

/**
 * Fetch libraries for a specific brand
 */
export async function fetchLibraries(
  brandId: string,
  pageSize: number = 50,
  cursor?: string
): Promise<PaginatedResponse<Library>> {
  const client = getClient();

  try {
    const response = await client.request<{
      brand: {
        libraries: PaginatedResponse<Library>;
      };
    }>(LIBRARIES_QUERY, {
      brandId,
      first: pageSize,
      after: cursor,
    });

    return response.brand.libraries;
  } catch (error) {
    console.error('Error fetching libraries:', error);
    throw new Error('Failed to fetch libraries');
  }
}

/**
 * Fetch all libraries for a brand with automatic pagination
 */
export async function fetchAllLibraries(brandId: string): Promise<Library[]> {
  let allLibraries: Library[] = [];
  let hasMore = true;
  let cursor: string | undefined;

  while (hasMore) {
    const response = await fetchLibraries(brandId, 50, cursor);
    allLibraries = [...allLibraries, ...response.nodes];
    hasMore = response.pageInfo.hasNextPage;
    cursor = response.pageInfo.endCursor;
  }

  return allLibraries;
}

/**
 * Fetch metadata schemas for a specific library
 */
export async function fetchMetadataSchemas(
  libraryId: string,
  pageSize: number = 50,
  cursor?: string
): Promise<PaginatedResponse<MetadataSchema>> {
  const client = getClient();

  try {
    const response = await client.request<{
      library: {
        metadataSchemas: PaginatedResponse<MetadataSchema>;
      };
    }>(METADATA_SCHEMAS_QUERY, {
      libraryId,
      first: pageSize,
      after: cursor,
    });

    return response.library.metadataSchemas;
  } catch (error) {
    console.error('Error fetching metadata schemas:', error);
    throw new Error('Failed to fetch metadata schemas');
  }
}

/**
 * Fetch all metadata schemas for a library with automatic pagination
 */
export async function fetchAllMetadataSchemas(libraryId: string): Promise<MetadataSchema[]> {
  let allSchemas: MetadataSchema[] = [];
  let hasMore = true;
  let cursor: string | undefined;

  while (hasMore) {
    const response = await fetchMetadataSchemas(libraryId, 50, cursor);
    allSchemas = [...allSchemas, ...response.nodes];
    hasMore = response.pageInfo.hasNextPage;
    cursor = response.pageInfo.endCursor;
  }

  return allSchemas;
}

/**
 * Create a new metadata schema in the specified library
 */
export async function createMetadataSchema(
  libraryId: string,
  schema: Omit<MetadataSchema, 'id' | 'libraryId'>
): Promise<MetadataSchema> {
  const client = getClient();

  try {
    const response = await client.request<{
      createMetadataSchema: {
        metadataSchema: MetadataSchema;
      };
    }>(CREATE_METADATA_SCHEMA_MUTATION, {
      input: {
        libraryId,
        name: schema.name,
        description: schema.description,
        fields: schema.fields.map((field) => ({
          name: field.name,
          type: field.type,
          description: field.description,
          required: field.required,
          defaultValue: field.defaultValue,
          options: field.options,
        })),
      },
    });

    return response.createMetadataSchema.metadataSchema;
  } catch (error) {
    console.error('Error creating metadata schema:', error);
    throw new Error(`Failed to create metadata schema: ${schema.name}`);
  }
}

/**
 * Batch create multiple metadata schemas
 */
export async function batchCreateMetadataSchemas(
  libraryId: string,
  schemas: Omit<MetadataSchema, 'id' | 'libraryId'>[],
  onProgress?: (completed: number, total: number) => void
): Promise<{
  successful: MetadataSchema[];
  failed: Array<{ schema: Omit<MetadataSchema, 'id' | 'libraryId'>; error: string }>;
}> {
  const successful: MetadataSchema[] = [];
  const failed: Array<{ schema: Omit<MetadataSchema, 'id' | 'libraryId'>; error: string }> = [];

  for (let i = 0; i < schemas.length; i++) {
    try {
      const created = await createMetadataSchema(libraryId, schemas[i]);
      successful.push(created);
    } catch (error) {
      failed.push({
        schema: schemas[i],
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }

    if (onProgress) {
      onProgress(i + 1, schemas.length);
    }
  }

  return { successful, failed };
}
