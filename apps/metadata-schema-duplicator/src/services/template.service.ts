/**
 * Template service for managing saved metadata schema templates
 * Uses localStorage for persistence
 */

import type { MetadataTemplate, MetadataSchema } from '../types';

const STORAGE_KEY = 'metadata-schema-templates';

/**
 * Generate a unique ID for templates
 */
function generateId(): string {
  return `template-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get all templates from localStorage
 */
function getTemplatesFromStorage(): MetadataTemplate[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as MetadataTemplate[];
  } catch (error) {
    console.error('Error reading templates from storage:', error);
    return [];
  }
}

/**
 * Save templates to localStorage
 */
function saveTemplatesToStorage(templates: MetadataTemplate[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
  } catch (error) {
    console.error('Error saving templates to storage:', error);
    throw new Error('Failed to save templates');
  }
}

/**
 * Get all saved templates
 */
export function getAllTemplates(): MetadataTemplate[] {
  return getTemplatesFromStorage();
}

/**
 * Get a template by ID
 */
export function getTemplateById(id: string): MetadataTemplate | null {
  const templates = getTemplatesFromStorage();
  return templates.find((t) => t.id === id) || null;
}

/**
 * Create a new template from a metadata schema
 */
export function createTemplate(
  name: string,
  schema: Omit<MetadataSchema, 'id' | 'libraryId'>,
  description?: string
): MetadataTemplate {
  const templates = getTemplatesFromStorage();

  const newTemplate: MetadataTemplate = {
    id: generateId(),
    name,
    description,
    schema,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  templates.push(newTemplate);
  saveTemplatesToStorage(templates);

  return newTemplate;
}

/**
 * Update an existing template
 */
export function updateTemplate(
  id: string,
  updates: Partial<Omit<MetadataTemplate, 'id' | 'createdAt'>>
): MetadataTemplate {
  const templates = getTemplatesFromStorage();
  const index = templates.findIndex((t) => t.id === id);

  if (index === -1) {
    throw new Error(`Template with ID ${id} not found`);
  }

  const updatedTemplate: MetadataTemplate = {
    ...templates[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  templates[index] = updatedTemplate;
  saveTemplatesToStorage(templates);

  return updatedTemplate;
}

/**
 * Delete a template by ID
 */
export function deleteTemplate(id: string): void {
  const templates = getTemplatesFromStorage();
  const filtered = templates.filter((t) => t.id !== id);

  if (filtered.length === templates.length) {
    throw new Error(`Template with ID ${id} not found`);
  }

  saveTemplatesToStorage(filtered);
}

/**
 * Delete all templates
 */
export function clearAllTemplates(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Export templates as JSON
 */
export function exportTemplates(): string {
  const templates = getTemplatesFromStorage();
  return JSON.stringify(templates, null, 2);
}

/**
 * Import templates from JSON
 */
export function importTemplates(jsonData: string, merge: boolean = false): MetadataTemplate[] {
  try {
    const imported = JSON.parse(jsonData) as MetadataTemplate[];

    if (!Array.isArray(imported)) {
      throw new Error('Invalid template data format');
    }

    const existingTemplates = merge ? getTemplatesFromStorage() : [];

    // Regenerate IDs to avoid conflicts
    const newTemplates = imported.map((template) => ({
      ...template,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));

    const allTemplates = [...existingTemplates, ...newTemplates];
    saveTemplatesToStorage(allTemplates);

    return newTemplates;
  } catch (error) {
    console.error('Error importing templates:', error);
    throw new Error('Failed to import templates');
  }
}

/**
 * Check if a template name already exists
 */
export function templateNameExists(name: string): boolean {
  const templates = getTemplatesFromStorage();
  return templates.some((t) => t.name.toLowerCase() === name.toLowerCase());
}

/**
 * Get template statistics
 */
export function getTemplateStats(): {
  total: number;
  totalFields: number;
  averageFieldsPerTemplate: number;
} {
  const templates = getTemplatesFromStorage();

  const totalFields = templates.reduce((sum, t) => sum + t.schema.fields.length, 0);

  return {
    total: templates.length,
    totalFields,
    averageFieldsPerTemplate: templates.length > 0 ? totalFields / templates.length : 0,
  };
}
