/**
 * SchemaSelector Component
 * Displays available metadata schemas in a table and allows selection
 */

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@frontify/fondue/components';
import { Checkbox } from '@frontify/fondue/components';
import { Text } from '@frontify/fondue/components';
import { Box } from '@frontify/fondue/components';
import { Flex } from '@frontify/fondue/components';
import { LoadingCircle } from '@frontify/fondue/components';
import { Badge } from '@frontify/fondue/components';
import { TextInput } from '@frontify/fondue/components';
import { IconExclamationMarkTriangle, IconMagnifyingGlass } from '@frontify/fondue-icons';
import type { MetadataSchema } from '../types';
import { fetchAllMetadataSchemas } from '../services/graphql.service';

export type SchemaSelectorProps = {
  libraryId: string;
  libraryName: string;
  availableSchemas: MetadataSchema[];
  selectedSchemas: string[];
  onSchemasLoaded: (schemas: MetadataSchema[]) => void;
  onToggleSchema: (schemaId: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onNext: () => void;
  onBack: () => void;
};

export function SchemaSelector({
  libraryId,
  libraryName,
  availableSchemas,
  selectedSchemas,
  onSchemasLoaded,
  onToggleSchema,
  onSelectAll,
  onDeselectAll,
  onNext,
  onBack,
}: SchemaSelectorProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Load schemas on mount
  useEffect(() => {
    async function loadSchemas() {
      try {
        setLoading(true);
        setError(null);
        const schemas = await fetchAllMetadataSchemas(libraryId);
        onSchemasLoaded(schemas);
      } catch (err) {
        setError('Failed to load metadata schemas. Please try again.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    if (availableSchemas.length === 0) {
      loadSchemas();
    }
  }, [libraryId, availableSchemas.length, onSchemasLoaded]);

  // Filter schemas based on search query
  const filteredSchemas = useMemo(() => {
    if (!searchQuery.trim()) return availableSchemas;

    const query = searchQuery.toLowerCase();
    return availableSchemas.filter(
      (schema) =>
        schema.name.toLowerCase().includes(query) ||
        schema.description?.toLowerCase().includes(query)
    );
  }, [availableSchemas, searchQuery]);

  const allSelected = availableSchemas.length > 0 && selectedSchemas.length === availableSchemas.length;
  const someSelected = selectedSchemas.length > 0 && selectedSchemas.length < availableSchemas.length;

  if (loading) {
    return (
      <Flex className="items-center justify-center py-12">
        <Box className="text-center">
          <LoadingCircle size="large" />
          <Text size="body-medium" className="mt-4 text-text-weak">
            Loading metadata schemas...
          </Text>
        </Box>
      </Flex>
    );
  }

  return (
    <Box className="space-y-6">
      {/* Header */}
      <Box>
        <Text as="h2" size="heading-xl" weight="strong">
          Select Schemas
        </Text>
        <Text as="p" size="body-medium" className="mt-2 text-text-weak">
          Choose the metadata schemas to import from <strong>{libraryName}</strong>.
        </Text>
      </Box>

      {/* Error message */}
      {error && (
        <Flex className="gap-2 p-4 bg-box-negative-strong rounded-md items-start">
          <IconExclamationMarkTriangle size={20} className="text-text-negative flex-shrink-0" />
          <Text size="body-small" className="text-text-negative">
            {error}
          </Text>
        </Flex>
      )}

      {availableSchemas.length > 0 && (
        <>
          {/* Search and selection controls */}
          <Flex className="gap-4 items-center">
            <Box className="flex-1">
              <TextInput
                type="text"
                placeholder="Search schemas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                // icon={<IconMagnifyingGlass size={16} />}
              />
            </Box>
            <Flex className="gap-2">
              <Button
                variant="default"
                emphasis="weak"
                size="medium"
                onPress={onSelectAll}
                disabled={allSelected}
              >
                Select All
              </Button>
              <Button
                variant="default"
                emphasis="weak"
                size="medium"
                onPress={onDeselectAll}
                disabled={selectedSchemas.length === 0}
              >
                Deselect All
              </Button>
            </Flex>
          </Flex>

          {/* Selection summary */}
          <Flex className="gap-2 items-center">
            <Badge>
              {selectedSchemas.length} of {availableSchemas.length} selected
            </Badge>
            {filteredSchemas.length < availableSchemas.length && (
              <Badge>
                {filteredSchemas.length} matches
              </Badge>
            )}
          </Flex>

          {/* Schemas table */}
          <Box className="border border-line-strong rounded-lg overflow-hidden">
            <Box className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-box-neutral-strong border-b border-line-strong">
                  <tr>
                    <th className="p-3 text-left w-12">
                      <Checkbox
                        checked={allSelected}
                        // indeterminate={someSelected}
                        onChange={() => {
                          if (allSelected || someSelected) {
                            onDeselectAll();
                          } else {
                            onSelectAll();
                          }
                        }}
                        aria-label="Select all schemas"
                      />
                    </th>
                    <th className="p-3 text-left">
                      <Text size="body-small" weight="strong">
                        Schema Name
                      </Text>
                    </th>
                    <th className="p-3 text-left">
                      <Text size="body-small" weight="strong">
                        Description
                      </Text>
                    </th>
                    <th className="p-3 text-left w-24">
                      <Text size="body-small" weight="strong">
                        Fields
                      </Text>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSchemas.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center">
                        <Text size="body-medium" className="text-text-weak">
                          {searchQuery ? 'No schemas match your search.' : 'No schemas available.'}
                        </Text>
                      </td>
                    </tr>
                  ) : (
                    filteredSchemas.map((schema) => {
                      const isSelected = selectedSchemas.includes(schema.id);
                      return (
                        <tr
                          key={schema.id}
                          className={`border-b border-line-xx-strong last:border-0 hover:bg-box-neutral-strong cursor-pointer ${
                            isSelected ? 'bg-box-selected-strong' : ''
                          }`}
                          onClick={() => onToggleSchema(schema.id)}
                        >
                          <td className="p-3">
                            <Checkbox
                              checked={isSelected}
                              onChange={() => onToggleSchema(schema.id)}
                              aria-label={`Select ${schema.name}`}
                            />
                          </td>
                          <td className="p-3">
                            <Text size="body-medium" weight="strong">
                              {schema.name}
                            </Text>
                          </td>
                          <td className="p-3">
                            <Text size="body-small" className="text-text-weak">
                              {schema.description || '—'}
                            </Text>
                          </td>
                          <td className="p-3">
                            <Badge>{schema.fields.length}</Badge>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </Box>
          </Box>
        </>
      )}

      {/* Navigation */}
      <Flex className="justify-between pt-4 border-t border-line-strong">
        <Button variant="default" size="large" onPress={onBack}>
          Back
        </Button>
        <Button
          variant="loud"
          size="large"
          disabled={selectedSchemas.length === 0}
          onPress={onNext}
        >
          Next: Configure Import
        </Button>
      </Flex>
    </Box>
  );
}
