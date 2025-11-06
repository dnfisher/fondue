/**
 * SourceSelector Component
 * Allows users to select a brand and library to import schemas from
 */

import { useState, useEffect } from 'react';
import { Button } from '@frontify/fondue/components';
import { Select } from '@frontify/fondue/components';
import { Text } from '@frontify/fondue/components';
import { Box } from '@frontify/fondue/components';
import { Flex } from '@frontify/fondue/components';
import { LoadingCircle } from '@frontify/fondue/components';
import { IconCheckMark, IconExclamationMarkTriangle } from '@frontify/fondue-icons';
import type { Brand, Library } from '../types';
import { fetchAllBrands, fetchAllLibraries } from '../services/graphql.service';

export type SourceSelectorProps = {
  selectedBrand?: Brand;
  selectedLibrary?: Library;
  onBrandChange: (brand?: Brand) => void;
  onLibraryChange: (library?: Library) => void;
  onNext: () => void;
};

export function SourceSelector({
  selectedBrand,
  selectedLibrary,
  onBrandChange,
  onLibraryChange,
  onNext,
}: SourceSelectorProps) {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [libraries, setLibraries] = useState<Library[]>([]);
  const [loadingBrands, setLoadingBrands] = useState(true);
  const [loadingLibraries, setLoadingLibraries] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load brands on mount
  useEffect(() => {
    async function loadBrands() {
      try {
        setLoadingBrands(true);
        setError(null);
        const data = await fetchAllBrands();
        setBrands(data);
      } catch (err) {
        setError('Failed to load brands. Please check your connection and try again.');
        console.error(err);
      } finally {
        setLoadingBrands(false);
      }
    }

    loadBrands();
  }, []);

  // Load libraries when brand changes
  useEffect(() => {
    async function loadLibraries() {
      if (!selectedBrand) {
        setLibraries([]);
        return;
      }

      try {
        setLoadingLibraries(true);
        setError(null);
        const data = await fetchAllLibraries(selectedBrand.id);
        setLibraries(data);
      } catch (err) {
        setError('Failed to load libraries. Please try again.');
        console.error(err);
      } finally {
        setLoadingLibraries(false);
      }
    }

    loadLibraries();
  }, [selectedBrand]);

  const handleBrandChange = (brandId: string) => {
    const brand = brands.find((b) => b.id === brandId);
    onBrandChange(brand);
    onLibraryChange(undefined);
  };

  const handleLibraryChange = (libraryId: string) => {
    const library = libraries.find((l) => l.id === libraryId);
    onLibraryChange(library);
  };

  const canProceed = selectedBrand && selectedLibrary;

  return (
    <Box className="space-y-6">
      {/* Header */}
      <Box>
        <Text as="h2" size="heading-xl" weight="strong">
          Select Source
        </Text>
        <Text as="p" size="body-medium" className="mt-2 text-text-weak">
          Choose the brand and library you want to import metadata schemas from.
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

      {/* Brand selector */}
      <Box>
        <Text as="label" size="body-medium" weight="strong" className="block mb-2">
          Brand
        </Text>
        {loadingBrands ? (
          <Flex className="items-center gap-2 p-4">
            <LoadingCircle size="small" />
            <Text size="body-small" className="text-text-weak">
              Loading brands...
            </Text>
          </Flex>
        ) : (
          <Select
            value={selectedBrand?.id || ''}
            onChange={(e) => handleBrandChange(e.target.value)}
            disabled={brands.length === 0}
          >
            <option value="">Select a brand</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </Select>
        )}
        {selectedBrand && (
          <Flex className="mt-2 gap-2 items-center">
            <IconCheckMark size={16} className="text-text-positive" />
            <Text size="body-small" className="text-text-weak">
              Selected: {selectedBrand.name}
            </Text>
          </Flex>
        )}
      </Box>

      {/* Library selector */}
      {selectedBrand && (
        <Box>
          <Text as="label" size="body-medium" weight="strong" className="block mb-2">
            Library
          </Text>
          {loadingLibraries ? (
            <Flex className="items-center gap-2 p-4">
              <LoadingCircle size="small" />
              <Text size="body-small" className="text-text-weak">
                Loading libraries...
              </Text>
            </Flex>
          ) : (
            <Select
              value={selectedLibrary?.id || ''}
              onChange={(e) => handleLibraryChange(e.target.value)}
              disabled={libraries.length === 0}
            >
              <option value="">Select a library</option>
              {libraries.map((library) => (
                <option key={library.id} value={library.id}>
                  {library.name}
                </option>
              ))}
            </Select>
          )}
          {selectedLibrary && (
            <Flex className="mt-2 gap-2 items-center">
              <IconCheckMark size={16} className="text-text-positive" />
              <Text size="body-small" className="text-text-weak">
                Selected: {selectedLibrary.name}
              </Text>
            </Flex>
          )}
        </Box>
      )}

      {/* Next button */}
      <Flex className="justify-end pt-4 border-t border-line-strong">
        <Button
          variant="loud"
          size="large"
          disabled={!canProceed}
          onPress={onNext}
        >
          Next: Select Schemas
        </Button>
      </Flex>
    </Box>
  );
}
