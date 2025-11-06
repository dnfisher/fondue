/**
 * TemplateManager Component
 * Modal for viewing, loading, and deleting saved templates
 */

import { useState, useEffect } from 'react';
import { Button } from '@frontify/fondue/components';
import { Text } from '@frontify/fondue/components';
import { Box } from '@frontify/fondue/components';
import { Flex } from '@frontify/fondue/components';
import { Dialog } from '@frontify/fondue/components';
import { Badge } from '@frontify/fondue/components';
import { IconTrashCan, IconDownload } from '@frontify/fondue-icons';
import type { MetadataTemplate } from '../types';
import { getAllTemplates, deleteTemplate } from '../services/template.service';

export type TemplateManagerProps = {
  open: boolean;
  onClose: () => void;
  onLoadTemplate: (template: MetadataTemplate) => void;
};

export function TemplateManager({ open, onClose, onLoadTemplate }: TemplateManagerProps) {
  const [templates, setTemplates] = useState<MetadataTemplate[]>([]);

  useEffect(() => {
    if (open) {
      loadTemplates();
    }
  }, [open]);

  const loadTemplates = () => {
    const allTemplates = getAllTemplates();
    setTemplates(allTemplates);
  };

  const handleDelete = (templateId: string) => {
    if (confirm('Are you sure you want to delete this template?')) {
      deleteTemplate(templateId);
      loadTemplates();
    }
  };

  const handleLoad = (template: MetadataTemplate) => {
    onLoadTemplate(template);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <Box className="space-y-6 min-w-[600px] max-w-[800px]">
        <Box>
          <Text as="h2" size="heading-xl" weight="strong">
            Saved Templates
          </Text>
          <Text as="p" size="body-medium" className="mt-2 text-text-weak">
            Load a previously saved template to quickly import common metadata schemas.
          </Text>
        </Box>

        {templates.length === 0 ? (
          <Box className="text-center py-12 px-4 bg-box-neutral-strong rounded-lg">
            <Text size="body-large" className="text-text-weak">
              No templates saved yet
            </Text>
            <Text size="body-small" className="mt-2 text-text-weak">
              Save schemas as templates during import to reuse them later.
            </Text>
          </Box>
        ) : (
          <Box className="border border-line-strong rounded-lg overflow-hidden">
            <Box className="max-h-[500px] overflow-y-auto">
              <table className="w-full">
                <thead className="bg-box-neutral-strong border-b border-line-strong sticky top-0">
                  <tr>
                    <th className="p-3 text-left">
                      <Text size="body-small" weight="strong">
                        Template Name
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
                    <th className="p-3 text-left w-32">
                      <Text size="body-small" weight="strong">
                        Actions
                      </Text>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {templates.map((template) => (
                    <tr
                      key={template.id}
                      className="border-b border-line-xx-strong last:border-0 hover:bg-box-neutral-strong"
                    >
                      <td className="p-3">
                        <Text size="body-medium" weight="strong">
                          {template.name}
                        </Text>
                        <Text size="body-small" className="text-text-weak">
                          {new Date(template.updatedAt).toLocaleDateString()}
                        </Text>
                      </td>
                      <td className="p-3">
                        <Text size="body-small" className="text-text-weak">
                          {template.description || '—'}
                        </Text>
                      </td>
                      <td className="p-3">
                        <Badge>{template.schema.fields.length}</Badge>
                      </td>
                      <td className="p-3">
                        <Flex className="gap-2">
                          <Button
                            variant="positive"
                            emphasis="weak"
                            size="small"
                            onPress={() => handleLoad(template)}
                            aria-label="Load template"
                          >
                            <IconDownload size={16} />
                            Load
                          </Button>
                          <Button
                            variant="danger"
                            emphasis="weak"
                            size="small"
                            onPress={() => handleDelete(template.id)}
                            aria-label="Delete template"
                          >
                            <IconTrashCan size={16} />
                          </Button>
                        </Flex>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Box>
          </Box>
        )}

        <Flex className="justify-end pt-4 border-t border-line-strong">
          <Button variant="default" size="medium" onPress={onClose}>
            Close
          </Button>
        </Flex>
      </Box>
    </Dialog>
  );
}
