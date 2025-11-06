/**
 * Schema service for managing metadata schema operations
 * Handles merging, conflict resolution, and validation
 */

import type { MetadataSchema, MetadataField, ImportMode } from '../types';
import {
  createMetadataSchema,
  batchCreateMetadataSchemas,
  fetchAllMetadataSchemas,
} from './graphql.service';

/**
 * Check if a schema name exists in the destination library
 */
export async function schemaExists(
  libraryId: string,
  schemaName: string
): Promise<boolean> {
  const existingSchemas = await fetchAllMetadataSchemas(libraryId);
  return existingSchemas.some(
    (schema) => schema.name.toLowerCase() === schemaName.toLowerCase()
  );
}

/**
 * Find duplicate field names in a schema
 */
export function findDuplicateFields(fields: MetadataField[]): string[] {
  const fieldNames = fields.map((f) => f.name.toLowerCase());
  const duplicates = fieldNames.filter((name, index) => fieldNames.indexOf(name) !== index);
  return Array.from(new Set(duplicates));
}

/**
 * Validate a metadata schema before import
 */
export function validateSchema(schema: MetadataSchema): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Check required fields
  if (!schema.name || schema.name.trim() === '') {
    errors.push('Schema name is required');
  }

  if (!schema.fields || schema.fields.length === 0) {
    errors.push('Schema must have at least one field');
  }

  // Check for duplicate field names
  const duplicates = findDuplicateFields(schema.fields);
  if (duplicates.length > 0) {
    errors.push(`Duplicate field names found: ${duplicates.join(', ')}`);
  }

  // Validate individual fields
  schema.fields.forEach((field, index) => {
    if (!field.name || field.name.trim() === '') {
      errors.push(`Field at position ${index + 1} is missing a name`);
    }

    if (!field.type) {
      errors.push(`Field "${field.name}" is missing a type`);
    }

    // Validate select field options
    if ((field.type === 'SELECT' || field.type === 'MULTI_SELECT') && (!field.options || field.options.length === 0)) {
      errors.push(`Field "${field.name}" requires at least one option`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Merge fields from source schema into destination schema
 * Avoids duplicates based on field names
 */
export function mergeSchemaFields(
  destinationFields: MetadataField[],
  sourceFields: MetadataField[],
  overwriteExisting: boolean = false
): MetadataField[] {
  const merged = [...destinationFields];
  const existingFieldNames = new Set(
    destinationFields.map((f) => f.name.toLowerCase())
  );

  sourceFields.forEach((sourceField) => {
    const fieldNameLower = sourceField.name.toLowerCase();

    if (existingFieldNames.has(fieldNameLower)) {
      if (overwriteExisting) {
        // Replace existing field
        const index = merged.findIndex(
          (f) => f.name.toLowerCase() === fieldNameLower
        );
        if (index !== -1) {
          merged[index] = { ...sourceField };
        }
      }
      // Otherwise skip (don't add duplicate)
    } else {
      // Add new field
      merged.push({ ...sourceField });
      existingFieldNames.add(fieldNameLower);
    }
  });

  return merged;
}

/**
 * Generate a unique schema name if name already exists
 */
export function generateUniqueName(baseName: string, existingNames: string[]): string {
  const existingNamesLower = existingNames.map((n) => n.toLowerCase());
  let name = baseName;
  let counter = 1;

  while (existingNamesLower.includes(name.toLowerCase())) {
    name = `${baseName} (${counter})`;
    counter++;
  }

  return name;
}

/**
 * Import schemas into destination library
 */
export async function importSchemas(
  destinationLibraryId: string,
  schemas: MetadataSchema[],
  mode: ImportMode,
  options: {
    overwriteExisting?: boolean;
    skipDuplicates?: boolean;
  } = {},
  onProgress?: (completed: number, total: number, currentSchema: string) => void
): Promise<{
  successful: MetadataSchema[];
  failed: Array<{ schema: MetadataSchema; error: string }>;
  skipped: MetadataSchema[];
}> {
  const successful: MetadataSchema[] = [];
  const failed: Array<{ schema: MetadataSchema; error: string }> = [];
  const skipped: MetadataSchema[] = [];

  // Get existing schemas in destination
  const existingSchemas = await fetchAllMetadataSchemas(destinationLibraryId);
  const existingSchemaMap = new Map(
    existingSchemas.map((s) => [s.name.toLowerCase(), s])
  );

  for (let i = 0; i < schemas.length; i++) {
    const schema = schemas[i];

    if (onProgress) {
      onProgress(i, schemas.length, schema.name);
    }

    // Validate schema
    const validation = validateSchema(schema);
    if (!validation.valid) {
      failed.push({
        schema,
        error: `Validation failed: ${validation.errors.join(', ')}`,
      });
      continue;
    }

    const schemaNameLower = schema.name.toLowerCase();
    const existingSchema = existingSchemaMap.get(schemaNameLower);

    if (mode === 'merge' && existingSchema) {
      // Merge mode: add fields to existing schema
      try {
        const mergedFields = mergeSchemaFields(
          existingSchema.fields,
          schema.fields,
          options.overwriteExisting
        );

        // Create new schema with merged fields
        // Note: In a real implementation, you would update the existing schema
        // For now, we create a new one with a unique name
        const uniqueName = generateUniqueName(
          schema.name,
          existingSchemas.map((s) => s.name)
        );

        const created = await createMetadataSchema(destinationLibraryId, {
          name: uniqueName,
          description: schema.description || existingSchema.description,
          fields: mergedFields,
        });

        successful.push(created);
      } catch (error) {
        failed.push({
          schema,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    } else if (mode === 'create') {
      // Create mode
      if (existingSchema && options.skipDuplicates) {
        skipped.push(schema);
        continue;
      }

      try {
        let schemaName = schema.name;

        // Generate unique name if exists
        if (existingSchema) {
          schemaName = generateUniqueName(
            schema.name,
            existingSchemas.map((s) => s.name)
          );
        }

        const created = await createMetadataSchema(destinationLibraryId, {
          name: schemaName,
          description: schema.description,
          fields: schema.fields,
        });

        successful.push(created);
      } catch (error) {
        failed.push({
          schema,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }
  }

  if (onProgress) {
    onProgress(schemas.length, schemas.length, 'Complete');
  }

  return { successful, failed, skipped };
}
