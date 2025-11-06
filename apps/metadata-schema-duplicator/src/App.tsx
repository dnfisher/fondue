/**
 * Main App Component
 * Metadata Schema Duplicator - Multi-step wizard for importing metadata schemas
 */

import { useEffect, useState } from 'react';
import '@frontify/fondue/styles';
import { ThemeProvider } from '@frontify/fondue/components';
import { Box } from '@frontify/fondue/components';
import { Flex } from '@frontify/fondue/components';
import { Text } from '@frontify/fondue/components';
import { Button } from '@frontify/fondue/components';
import { Badge } from '@frontify/fondue/components';
import { Divider } from '@frontify/fondue/components';
import { IconBookmarkSimple } from '@frontify/fondue-icons';
import { useAppState } from './hooks/useAppState';
import { SourceSelector } from './components/SourceSelector';
import { SchemaSelector } from './components/SchemaSelector';
import { ImportOptions } from './components/ImportOptions';
import { ImportProgress } from './components/ImportProgress';
import { TemplateManager } from './components/TemplateManager';
import { initializeGraphQLClient } from './services/graphql.service';
import { importSchemas } from './services/schema.service';
import { createTemplate } from './services/template.service';
import type { StepId, MetadataTemplate } from './types';

// Configuration - these would typically come from environment variables or user input
const API_ENDPOINT = 'https://api.frontify.com/graphql';
const DESTINATION_LIBRARY_ID = 'your-destination-library-id';

function App() {
  const {
    state,
    setCurrentStep,
    setSelectedBrand,
    setSelectedLibrary,
    setAvailableSchemas,
    toggleSchemaSelection,
    selectAllSchemas,
    deselectAllSchemas,
    setImportOptions,
    setImportState,
    resetState,
  } = useAppState();

  const [templateManagerOpen, setTemplateManagerOpen] = useState(false);
  const [apiToken, setApiToken] = useState('');
  const [isConfigured, setIsConfigured] = useState(false);

  // Initialize GraphQL client
  useEffect(() => {
    // In a real app, this would be done via a configuration UI or environment variables
    const token = localStorage.getItem('frontify_api_token');
    if (token) {
      setApiToken(token);
      initializeGraphQLClient(API_ENDPOINT, token);
      setIsConfigured(true);
    }
  }, []);

  // Handle import execution
  const handleStartImport = async () => {
    if (!state.source.selectedLibrary) return;

    setCurrentStep('import');
    setImportState({ status: 'loading', progress: 0 });

    const selectedSchemaObjects = state.schemas.availableSchemas.filter((schema) =>
      state.schemas.selectedSchemas.includes(schema.id)
    );

    try {
      const result = await importSchemas(
        DESTINATION_LIBRARY_ID,
        selectedSchemaObjects,
        state.options.mode,
        {
          overwriteExisting: state.options.overwriteExisting,
          skipDuplicates: state.options.skipDuplicates,
        },
        (completed, total, currentSchema) => {
          const progress = Math.round((completed / total) * 100);
          setImportState({
            progress,
            message: `Importing: ${currentSchema}`,
          });
        }
      );

      // Save as template if requested
      if (state.options.saveAsTemplate && state.options.templateName) {
        try {
          createTemplate(
            state.options.templateName,
            {
              name: state.options.templateName,
              fields: selectedSchemaObjects.flatMap((s) => s.fields),
            },
            `Template created from ${selectedSchemaObjects.length} schemas`
          );
        } catch (err) {
          console.error('Failed to save template:', err);
        }
      }

      const errors: string[] = [];
      result.failed.forEach((f) => errors.push(`${f.schema.name}: ${f.error}`));
      result.skipped.forEach((s) => errors.push(`${s.name}: Skipped (duplicate)`));

      setImportState({
        status: 'success',
        progress: 100,
        message: 'Import completed successfully',
        createdSchemas: result.successful,
        errors: errors.length > 0 ? errors : undefined,
      });
    } catch (error) {
      setImportState({
        status: 'error',
        progress: 0,
        message: 'Import failed',
        errors: [error instanceof Error ? error.message : 'Unknown error occurred'],
      });
    }
  };

  // Handle template loading
  const handleLoadTemplate = (template: MetadataTemplate) => {
    // This is a simplified version - in a real app, you'd need to map templates to schemas
    console.log('Loading template:', template);
    // For now, just close the modal
    setTemplateManagerOpen(false);
  };

  // Step configuration
  const steps: Array<{ id: StepId; label: string; description: string }> = [
    { id: 'source', label: 'Source', description: 'Select brand and library' },
    { id: 'schema', label: 'Schemas', description: 'Choose schemas to import' },
    { id: 'options', label: 'Options', description: 'Configure import settings' },
    { id: 'import', label: 'Import', description: 'Review and execute' },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === state.currentStep);

  // Configuration screen
  if (!isConfigured) {
    return (
      <ThemeProvider theme="light">
        <Box className="min-h-screen bg-box-neutral-strong flex items-center justify-center p-4">
          <Box className="max-w-md w-full bg-box-neutral p-8 rounded-lg shadow-lg">
            <Text as="h1" size="heading-xl" weight="strong" className="mb-4">
              Metadata Schema Duplicator
            </Text>
            <Text size="body-medium" className="mb-6 text-text-weak">
              Please enter your Frontify API token to continue.
            </Text>
            <input
              type="password"
              placeholder="Enter API token..."
              value={apiToken}
              onChange={(e) => setApiToken(e.target.value)}
              className="w-full p-3 border border-line-strong rounded-md mb-4"
            />
            <Button
              variant="loud"
              size="large"
              hugWidth
              onPress={() => {
                if (apiToken) {
                  localStorage.setItem('frontify_api_token', apiToken);
                  initializeGraphQLClient(API_ENDPOINT, apiToken);
                  setIsConfigured(true);
                }
              }}
              disabled={!apiToken}
            >
              Connect
            </Button>
          </Box>
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme="light">
      <Box className="min-h-screen bg-box-neutral-strong">
        {/* Header */}
        <Box className="bg-box-neutral border-b border-line-strong">
          <Box className="max-w-6xl mx-auto px-6 py-4">
            <Flex className="items-center justify-between">
              <Box>
                <Text as="h1" size="heading-xl" weight="strong">
                  Metadata Schema Duplicator
                </Text>
                <Text size="body-small" className="text-text-weak">
                  Import metadata schemas from other libraries
                </Text>
              </Box>
              <Button
                variant="default"
                emphasis="weak"
                size="medium"
                onPress={() => setTemplateManagerOpen(true)}
              >
                <IconBookmarkSimple size={16} />
                Templates
              </Button>
            </Flex>
          </Box>
        </Box>

        {/* Progress stepper */}
        <Box className="bg-box-neutral border-b border-line-strong">
          <Box className="max-w-6xl mx-auto px-6 py-6">
            <Flex className="items-center justify-between">
              {steps.map((step, index) => {
                const isActive = step.id === state.currentStep;
                const isCompleted = index < currentStepIndex;

                return (
                  <Flex key={step.id} className="flex-1 items-center">
                    <Flex className="flex-col items-center flex-1">
                      <Flex className="items-center gap-2 mb-2">
                        <Box
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            isActive
                              ? 'bg-box-selected text-text-selected'
                              : isCompleted
                              ? 'bg-box-positive text-text-positive'
                              : 'bg-box-neutral-strong text-text-weak'
                          }`}
                        >
                          {index + 1}
                        </Box>
                      </Flex>
                      <Text
                        size="body-small"
                        weight={isActive ? 'strong' : 'regular'}
                        className={isActive ? '' : 'text-text-weak'}
                      >
                        {step.label}
                      </Text>
                    </Flex>
                    {index < steps.length - 1 && (
                      <Box
                        className={`h-0.5 flex-1 mx-2 ${
                          isCompleted ? 'bg-line-selected' : 'bg-line-strong'
                        }`}
                      />
                    )}
                  </Flex>
                );
              })}
            </Flex>
          </Box>
        </Box>

        {/* Main content */}
        <Box className="max-w-6xl mx-auto px-6 py-8">
          <Box className="bg-box-neutral rounded-lg shadow-md p-8">
            {state.currentStep === 'source' && (
              <SourceSelector
                selectedBrand={state.source.selectedBrand}
                selectedLibrary={state.source.selectedLibrary}
                onBrandChange={setSelectedBrand}
                onLibraryChange={setSelectedLibrary}
                onNext={() => setCurrentStep('schema')}
              />
            )}

            {state.currentStep === 'schema' && state.source.selectedLibrary && (
              <SchemaSelector
                libraryId={state.source.selectedLibrary.id}
                libraryName={state.source.selectedLibrary.name}
                availableSchemas={state.schemas.availableSchemas}
                selectedSchemas={state.schemas.selectedSchemas}
                onSchemasLoaded={setAvailableSchemas}
                onToggleSchema={toggleSchemaSelection}
                onSelectAll={selectAllSchemas}
                onDeselectAll={deselectAllSchemas}
                onNext={() => setCurrentStep('options')}
                onBack={() => setCurrentStep('source')}
              />
            )}

            {state.currentStep === 'options' && (
              <ImportOptions
                options={state.options}
                selectedSchemasCount={state.schemas.selectedSchemas.length}
                onOptionsChange={setImportOptions}
                onNext={handleStartImport}
                onBack={() => setCurrentStep('schema')}
              />
            )}

            {state.currentStep === 'import' && (
              <ImportProgress
                importState={state.importState}
                onStartOver={resetState}
                onBack={() => setCurrentStep('options')}
              />
            )}
          </Box>
        </Box>

        {/* Template Manager Modal */}
        <TemplateManager
          open={templateManagerOpen}
          onClose={() => setTemplateManagerOpen(false)}
          onLoadTemplate={handleLoadTemplate}
        />
      </Box>
    </ThemeProvider>
  );
}

export default App;
