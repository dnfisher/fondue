/**
 * ImportOptions Component
 * Configuration options for importing metadata schemas
 */

import { useState } from 'react';
import { Button } from '@frontify/fondue/components';
import { Checkbox } from '@frontify/fondue/components';
import { Text } from '@frontify/fondue/components';
import { Box } from '@frontify/fondue/components';
import { Flex } from '@frontify/fondue/components';
import { TextInput } from '@frontify/fondue/components';
import { Badge } from '@frontify/fondue/components';
import { Divider } from '@frontify/fondue/components';
import { IconInfo } from '@frontify/fondue-icons';
import type { ImportOptions as ImportOptionsType, ImportMode } from '../types';

export type ImportOptionsProps = {
  options: ImportOptionsType;
  selectedSchemasCount: number;
  onOptionsChange: (options: Partial<ImportOptionsType>) => void;
  onNext: () => void;
  onBack: () => void;
};

export function ImportOptions({
  options,
  selectedSchemasCount,
  onOptionsChange,
  onNext,
  onBack,
}: ImportOptionsProps) {
  const [templateName, setTemplateName] = useState(options.templateName || '');

  const handleModeChange = (mode: ImportMode) => {
    onOptionsChange({ mode });
  };

  const handleSaveAsTemplateChange = (checked: boolean) => {
    onOptionsChange({ saveAsTemplate: checked });
    if (!checked) {
      setTemplateName('');
      onOptionsChange({ templateName: undefined });
    }
  };

  const handleTemplateNameChange = (name: string) => {
    setTemplateName(name);
    onOptionsChange({ templateName: name });
  };

  const canProceed =
    !options.saveAsTemplate || (options.saveAsTemplate && templateName.trim() !== '');

  return (
    <Box className="space-y-6">
      {/* Header */}
      <Box>
        <Text as="h2" size="heading-xl" weight="strong">
          Configure Import
        </Text>
        <Text as="p" size="body-medium" className="mt-2 text-text-weak">
          Choose how to import <Badge>{selectedSchemasCount}</Badge> selected schema
          {selectedSchemasCount !== 1 ? 's' : ''}.
        </Text>
      </Box>

      {/* Import Mode */}
      <Box className="space-y-4">
        <Text as="h3" size="heading-small" weight="strong">
          Import Mode
        </Text>

        <Box className="space-y-3">
          {/* Create new */}
          <Box
            className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
              options.mode === 'create'
                ? 'border-border-selected bg-box-selected-strong'
                : 'border-line-strong hover:border-line-x-strong'
            }`}
            onClick={() => handleModeChange('create')}
          >
            <Flex className="gap-3 items-start">
              <input
                type="radio"
                checked={options.mode === 'create'}
                onChange={() => handleModeChange('create')}
                className="mt-1"
              />
              <Box className="flex-1">
                <Text size="body-medium" weight="strong">
                  Create new schemas
                </Text>
                <Text size="body-small" className="mt-1 text-text-weak">
                  Import schemas as new entries. Duplicate names will be automatically renamed.
                </Text>
              </Box>
            </Flex>
          </Box>

          {/* Merge */}
          <Box
            className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
              options.mode === 'merge'
                ? 'border-border-selected bg-box-selected-strong'
                : 'border-line-strong hover:border-line-x-strong'
            }`}
            onClick={() => handleModeChange('merge')}
          >
            <Flex className="gap-3 items-start">
              <input
                type="radio"
                checked={options.mode === 'merge'}
                onChange={() => handleModeChange('merge')}
                className="mt-1"
              />
              <Box className="flex-1">
                <Text size="body-medium" weight="strong">
                  Merge with existing schemas
                </Text>
                <Text size="body-small" className="mt-1 text-text-weak">
                  Add fields to existing schemas with matching names. New fields will be appended.
                </Text>
              </Box>
            </Flex>
          </Box>
        </Box>
      </Box>

      <Divider />

      {/* Additional Options */}
      <Box className="space-y-4">
        <Text as="h3" size="heading-small" weight="strong">
          Additional Options
        </Text>

        <Box className="space-y-3">
          {/* Skip duplicates (only for create mode) */}
          {options.mode === 'create' && (
            <Flex className="gap-3 items-start p-3 hover:bg-box-neutral-strong rounded-md">
              <Checkbox
                checked={options.skipDuplicates}
                onChange={(e) => onOptionsChange({ skipDuplicates: e.target.checked })}
                aria-label="Skip duplicate schemas"
              />
              <Box className="flex-1">
                <Text size="body-medium" weight="strong">
                  Skip duplicate schemas
                </Text>
                <Text size="body-small" className="text-text-weak">
                  Don't import schemas with names that already exist in the destination.
                </Text>
              </Box>
            </Flex>
          )}

          {/* Overwrite existing fields (only for merge mode) */}
          {options.mode === 'merge' && (
            <Flex className="gap-3 items-start p-3 hover:bg-box-neutral-strong rounded-md">
              <Checkbox
                checked={options.overwriteExisting}
                onChange={(e) => onOptionsChange({ overwriteExisting: e.target.checked })}
                aria-label="Overwrite existing fields"
              />
              <Box className="flex-1">
                <Text size="body-medium" weight="strong">
                  Overwrite existing fields
                </Text>
                <Text size="body-small" className="text-text-weak">
                  Replace existing fields with the same name. Otherwise, duplicate fields will be
                  skipped.
                </Text>
              </Box>
            </Flex>
          )}
        </Box>
      </Box>

      <Divider />

      {/* Template Options */}
      <Box className="space-y-4">
        <Text as="h3" size="heading-small" weight="strong">
          Template
        </Text>

        <Flex className="gap-3 items-start p-3 hover:bg-box-neutral-strong rounded-md">
          <Checkbox
            checked={options.saveAsTemplate}
            onChange={(e) => handleSaveAsTemplateChange(e.target.checked)}
            aria-label="Save as template"
          />
          <Box className="flex-1">
            <Text size="body-medium" weight="strong">
              Save as template
            </Text>
            <Text size="body-small" className="text-text-weak">
              Save these schemas as a reusable template for future imports.
            </Text>
          </Box>
        </Flex>

        {options.saveAsTemplate && (
          <Box className="ml-8 mt-3">
            <Text as="label" size="body-small" weight="strong" className="block mb-2">
              Template Name *
            </Text>
            <TextInput
              type="text"
              placeholder="Enter template name..."
              value={templateName}
              onChange={(e) => handleTemplateNameChange(e.target.value)}
              status={templateName.trim() === '' ? 'error' : 'neutral'}
            />
            {templateName.trim() === '' && (
              <Text size="body-small" className="mt-1 text-text-negative">
                Template name is required
              </Text>
            )}
          </Box>
        )}
      </Box>

      {/* Info box */}
      <Flex className="gap-3 p-4 bg-box-neutral-strong rounded-md items-start">
        <IconInfo size={20} className="text-text-weak flex-shrink-0 mt-0.5" />
        <Box className="flex-1">
          <Text size="body-small" className="text-text-weak">
            All imported schemas will be created in your current library. You can review and modify
            them after import.
          </Text>
        </Box>
      </Flex>

      {/* Navigation */}
      <Flex className="justify-between pt-4 border-t border-line-strong">
        <Button variant="default" size="large" onPress={onBack}>
          Back
        </Button>
        <Button variant="loud" size="large" disabled={!canProceed} onPress={onNext}>
          Start Import
        </Button>
      </Flex>
    </Box>
  );
}
