/**
 * Custom hook for managing application state
 */

import { useState, useCallback } from 'react';
import type {
  AppState,
  StepId,
  Brand,
  Library,
  MetadataSchema,
  ImportOptions,
} from '../types';

const initialState: AppState = {
  currentStep: 'source',
  source: {},
  schemas: {
    availableSchemas: [],
    selectedSchemas: [],
  },
  options: {
    mode: 'create',
    overwriteExisting: false,
    skipDuplicates: true,
    saveAsTemplate: false,
  },
  importState: {
    status: 'idle',
    progress: 0,
  },
};

export function useAppState() {
  const [state, setState] = useState<AppState>(initialState);

  const setCurrentStep = useCallback((step: StepId) => {
    setState((prev) => ({ ...prev, currentStep: step }));
  }, []);

  const setSelectedBrand = useCallback((brand?: Brand) => {
    setState((prev) => ({
      ...prev,
      source: { ...prev.source, selectedBrand: brand, selectedLibrary: undefined },
      schemas: { availableSchemas: [], selectedSchemas: [] },
    }));
  }, []);

  const setSelectedLibrary = useCallback((library?: Library) => {
    setState((prev) => ({
      ...prev,
      source: { ...prev.source, selectedLibrary: library },
      schemas: { availableSchemas: [], selectedSchemas: [] },
    }));
  }, []);

  const setAvailableSchemas = useCallback((schemas: MetadataSchema[]) => {
    setState((prev) => ({
      ...prev,
      schemas: { ...prev.schemas, availableSchemas: schemas },
    }));
  }, []);

  const toggleSchemaSelection = useCallback((schemaId: string) => {
    setState((prev) => {
      const isSelected = prev.schemas.selectedSchemas.includes(schemaId);
      const selectedSchemas = isSelected
        ? prev.schemas.selectedSchemas.filter((id) => id !== schemaId)
        : [...prev.schemas.selectedSchemas, schemaId];

      return {
        ...prev,
        schemas: { ...prev.schemas, selectedSchemas },
      };
    });
  }, []);

  const selectAllSchemas = useCallback(() => {
    setState((prev) => ({
      ...prev,
      schemas: {
        ...prev.schemas,
        selectedSchemas: prev.schemas.availableSchemas.map((s) => s.id),
      },
    }));
  }, []);

  const deselectAllSchemas = useCallback(() => {
    setState((prev) => ({
      ...prev,
      schemas: { ...prev.schemas, selectedSchemas: [] },
    }));
  }, []);

  const setImportOptions = useCallback((options: Partial<ImportOptions>) => {
    setState((prev) => ({
      ...prev,
      options: { ...prev.options, ...options },
    }));
  }, []);

  const setImportState = useCallback(
    (importState: Partial<AppState['importState']>) => {
      setState((prev) => ({
        ...prev,
        importState: { ...prev.importState, ...importState },
      }));
    },
    []
  );

  const resetState = useCallback(() => {
    setState(initialState);
  }, []);

  return {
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
  };
}
