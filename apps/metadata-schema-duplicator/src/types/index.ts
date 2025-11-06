/**
 * Type definitions for the Metadata Schema Duplicator app
 */

// Brand and Library types
export type Brand = {
  id: string;
  name: string;
  description?: string;
};

export type Library = {
  id: string;
  name: string;
  brandId: string;
  description?: string;
};

// Metadata Schema types
export type MetadataFieldType =
  | 'TEXT'
  | 'TEXTAREA'
  | 'NUMBER'
  | 'DATE'
  | 'BOOLEAN'
  | 'SELECT'
  | 'MULTI_SELECT'
  | 'URL'
  | 'EMAIL'
  | 'COLOR';

export type MetadataFieldOption = {
  id: string;
  value: string;
  label: string;
};

export type MetadataField = {
  id: string;
  name: string;
  type: MetadataFieldType;
  description?: string;
  required: boolean;
  options?: MetadataFieldOption[];
  defaultValue?: string;
};

export type MetadataSchema = {
  id: string;
  name: string;
  description?: string;
  fields: MetadataField[];
  libraryId: string;
};

// Template types
export type MetadataTemplate = {
  id: string;
  name: string;
  description?: string;
  schema: Omit<MetadataSchema, 'id' | 'libraryId'>;
  createdAt: string;
  updatedAt: string;
};

// Import options
export type ImportMode = 'create' | 'merge';

export type ImportOptions = {
  mode: ImportMode;
  overwriteExisting: boolean;
  skipDuplicates: boolean;
  saveAsTemplate: boolean;
  templateName?: string;
};

// App state
export type StepId = 'source' | 'schema' | 'options' | 'import';

export type SourceSelectionState = {
  selectedBrand?: Brand;
  selectedLibrary?: Library;
};

export type SchemaSelectionState = {
  availableSchemas: MetadataSchema[];
  selectedSchemas: string[]; // schema IDs
};

export type ImportState = {
  status: 'idle' | 'loading' | 'success' | 'error';
  progress: number;
  message?: string;
  errors?: string[];
  createdSchemas?: MetadataSchema[];
};

export type AppState = {
  currentStep: StepId;
  source: SourceSelectionState;
  schemas: SchemaSelectionState;
  options: ImportOptions;
  importState: ImportState;
};

// GraphQL pagination
export type PageInfo = {
  hasNextPage: boolean;
  endCursor?: string;
};

export type PaginatedResponse<T> = {
  nodes: T[];
  pageInfo: PageInfo;
  totalCount: number;
};

// API responses
export type GraphQLError = {
  message: string;
  locations?: { line: number; column: number }[];
  path?: string[];
  extensions?: Record<string, unknown>;
};

export type APIResponse<T> = {
  data?: T;
  errors?: GraphQLError[];
};
