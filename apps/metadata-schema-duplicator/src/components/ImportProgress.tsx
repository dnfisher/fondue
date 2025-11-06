/**
 * ImportProgress Component
 * Displays import progress and results
 */

import { Button } from '@frontify/fondue/components';
import { Text } from '@frontify/fondue/components';
import { Box } from '@frontify/fondue/components';
import { Flex } from '@frontify/fondue/components';
import { LoadingCircle } from '@frontify/fondue/components';
import { LoadingBar } from '@frontify/fondue/components';
import { Badge } from '@frontify/fondue/components';
import { Divider } from '@frontify/fondue/components';
import {
  IconCheckMark,
  IconExclamationMarkTriangle,
  IconCross,
  IconInfo,
} from '@frontify/fondue-icons';
import type { ImportState, MetadataSchema } from '../types';

export type ImportProgressProps = {
  importState: ImportState;
  onStartOver: () => void;
  onBack: () => void;
};

export function ImportProgress({ importState, onStartOver, onBack }: ImportProgressProps) {
  const { status, progress, message, errors, createdSchemas } = importState;

  return (
    <Box className="space-y-6">
      {/* Header */}
      <Box>
        <Text as="h2" size="heading-xl" weight="strong">
          {status === 'loading' && 'Importing Schemas...'}
          {status === 'success' && 'Import Complete!'}
          {status === 'error' && 'Import Failed'}
          {status === 'idle' && 'Ready to Import'}
        </Text>
      </Box>

      {/* Loading state */}
      {status === 'loading' && (
        <Box className="space-y-4">
          <Flex className="items-center justify-center py-8">
            <LoadingCircle size="large" />
          </Flex>

          <Box>
            <Flex className="justify-between mb-2">
              <Text size="body-small" className="text-text-weak">
                Progress
              </Text>
              <Text size="body-small" weight="strong">
                {progress}%
              </Text>
            </Flex>
            <LoadingBar progress={progress} />
          </Box>

          {message && (
            <Box className="text-center">
              <Text size="body-medium" className="text-text-weak">
                {message}
              </Text>
            </Box>
          )}
        </Box>
      )}

      {/* Success state */}
      {status === 'success' && (
        <Box className="space-y-6">
          <Flex className="items-center justify-center py-4">
            <Box className="flex items-center justify-center w-16 h-16 bg-box-positive-strong rounded-full">
              <IconCheckMark size={32} className="text-text-positive" />
            </Box>
          </Flex>

          <Box className="text-center">
            <Text size="body-large" className="text-text-weak">
              Successfully imported schemas to your library
            </Text>
          </Box>

          {createdSchemas && createdSchemas.length > 0 && (
            <>
              <Divider />

              <Box>
                <Flex className="items-center gap-2 mb-4">
                  <Text size="heading-small" weight="strong">
                    Imported Schemas
                  </Text>
                  <Badge>{createdSchemas.length}</Badge>
                </Flex>

                <Box className="border border-line-strong rounded-lg overflow-hidden">
                  <Box className="max-h-96 overflow-y-auto">
                    <table className="w-full">
                      <thead className="bg-box-neutral-strong border-b border-line-strong sticky top-0">
                        <tr>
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
                          <th className="p-3 text-left w-24">
                            <Text size="body-small" weight="strong">
                              Status
                            </Text>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {createdSchemas.map((schema) => (
                          <tr
                            key={schema.id}
                            className="border-b border-line-xx-strong last:border-0 hover:bg-box-neutral-strong"
                          >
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
                            <td className="p-3">
                              <Flex className="items-center gap-1">
                                <IconCheckMark size={16} className="text-text-positive" />
                                <Text size="body-small" className="text-text-positive">
                                  Created
                                </Text>
                              </Flex>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Box>
                </Box>
              </Box>
            </>
          )}

          {errors && errors.length > 0 && (
            <>
              <Divider />

              <Box>
                <Flex className="items-center gap-2 mb-4">
                  <IconExclamationMarkTriangle size={20} className="text-text-negative" />
                  <Text size="heading-small" weight="strong">
                    Warnings
                  </Text>
                  <Badge>{errors.length}</Badge>
                </Flex>

                <Box className="space-y-2">
                  {errors.map((error, index) => (
                    <Flex
                      key={index}
                      className="gap-2 p-3 bg-box-negative-strong rounded-md items-start"
                    >
                      <IconExclamationMarkTriangle
                        size={16}
                        className="text-text-negative flex-shrink-0 mt-0.5"
                      />
                      <Text size="body-small" className="text-text-negative">
                        {error}
                      </Text>
                    </Flex>
                  ))}
                </Box>
              </Box>
            </>
          )}
        </Box>
      )}

      {/* Error state */}
      {status === 'error' && (
        <Box className="space-y-6">
          <Flex className="items-center justify-center py-4">
            <Box className="flex items-center justify-center w-16 h-16 bg-box-negative-strong rounded-full">
              <IconCross size={32} className="text-text-negative" />
            </Box>
          </Flex>

          <Box className="text-center">
            <Text size="body-large" className="text-text-weak">
              {message || 'An error occurred during import'}
            </Text>
          </Box>

          {errors && errors.length > 0 && (
            <Box className="space-y-2">
              {errors.map((error, index) => (
                <Flex
                  key={index}
                  className="gap-2 p-3 bg-box-negative-strong rounded-md items-start"
                >
                  <IconCross size={16} className="text-text-negative flex-shrink-0 mt-0.5" />
                  <Text size="body-small" className="text-text-negative">
                    {error}
                  </Text>
                </Flex>
              ))}
            </Box>
          )}

          <Flex className="gap-3 p-4 bg-box-neutral-strong rounded-md items-start">
            <IconInfo size={20} className="text-text-weak flex-shrink-0 mt-0.5" />
            <Box className="flex-1">
              <Text size="body-small" className="text-text-weak">
                Please check the errors above and try again. If the problem persists, contact support.
              </Text>
            </Box>
          </Flex>
        </Box>
      )}

      {/* Idle state */}
      {status === 'idle' && (
        <Box className="text-center py-8">
          <Text size="body-medium" className="text-text-weak">
            Click "Start Import" to begin importing your selected schemas.
          </Text>
        </Box>
      )}

      {/* Navigation */}
      <Flex className="justify-between pt-4 border-t border-line-strong">
        {status === 'loading' ? (
          <Box />
        ) : status === 'success' || status === 'error' ? (
          <Button variant="loud" size="large" onPress={onStartOver} hugWidth>
            Start New Import
          </Button>
        ) : (
          <>
            <Button variant="default" size="large" onPress={onBack}>
              Back
            </Button>
            <Button variant="loud" size="large" disabled>
              Import Complete
            </Button>
          </>
        )}
      </Flex>
    </Box>
  );
}
