# Metadata Schema Duplicator

A powerful app for importing and duplicating metadata schemas across Frontify libraries, built with the Fondue design system.

## Features

✨ **Core Features:**

- **Query brands and libraries** with GraphQL pagination support
- **Select metadata schemas** to import with an intuitive table interface
- **Create metadata schemas** in destination library
- **Template management** for saving frequently-used metadata schemas
- **Merge or create modes** - choose to merge with existing fields or create new ones
- **Proper error handling** with detailed success/failure feedback
- **Desktop-focused design** using Fondue components for visual consistency

## Project Structure

```
metadata-schema-duplicator/
├── src/
│   ├── components/          # React components
│   │   ├── SourceSelector.tsx      # Brand/library selection
│   │   ├── SchemaSelector.tsx      # Schema selection table
│   │   ├── ImportOptions.tsx       # Import configuration
│   │   ├── ImportProgress.tsx      # Progress and results
│   │   └── TemplateManager.tsx     # Template CRUD operations
│   ├── services/           # Business logic and API calls
│   │   ├── graphql.service.ts      # GraphQL queries with pagination
│   │   ├── template.service.ts     # Template storage (localStorage)
│   │   └── schema.service.ts       # Schema operations and validation
│   ├── types/              # TypeScript type definitions
│   │   └── index.ts
│   ├── hooks/              # Custom React hooks
│   │   └── useAppState.ts
│   ├── utils/              # Utility functions
│   ├── App.tsx             # Main application component
│   ├── index.tsx           # Entry point
│   └── index.css           # Global styles
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Fondue Design System** - UI components from Frontify
  - `@frontify/fondue` - Core components
  - `@frontify/fondue-icons` - Icon library
  - `@frontify/fondue-tokens` - Design tokens
- **GraphQL** - API queries
  - `graphql` - GraphQL core
  - `graphql-request` - GraphQL client

## Getting Started

### Prerequisites

- Node.js 22+
- pnpm 10+
- Frontify API token with appropriate permissions
- Fondue packages must be built first

### Installation

**IMPORTANT:** Before running this app, you must build the Fondue design system packages first:

```bash
# From the monorepo root
pnpm install

# Build all Fondue packages (tokens, icons, components, charts)
# Note: You may need to install global dependencies first:
npm install -g rimraf tsx

# Build the packages
pnpm build

# This will build:
# - @frontify/fondue-tokens
# - @frontify/fondue-icons
# - @frontify/fondue-components
# - @frontify/fondue-charts
# - @frontify/fondue (main package)
```

Once the Fondue packages are built, the app will have access to all components.

### Configuration

1. **API Configuration**: The app requires configuration of:
   - `API_ENDPOINT` - Your Frontify GraphQL endpoint
   - `DESTINATION_LIBRARY_ID` - The library ID where schemas will be imported

   Update these in `src/App.tsx` or preferably through environment variables.

2. **API Token**: On first launch, you'll be prompted to enter your Frontify API token. This is stored in localStorage for convenience.

### Development

```bash
# Start the development server
pnpm dev

# Open http://localhost:3000
```

### Build

```bash
# Build for production
pnpm build

# Preview production build
pnpm preview
```

### Type Checking

```bash
# Run TypeScript type checker
pnpm typecheck
```

## Usage Guide

### Step 1: Select Source

1. Choose a **brand** from the dropdown
2. Select a **library** to import schemas from
3. Click "Next: Select Schemas"

### Step 2: Select Schemas

1. Browse available metadata schemas in the table
2. Use the search bar to filter schemas
3. Select individual schemas or use "Select All"
4. Click "Next: Configure Import"

### Step 3: Configure Import

Choose your import mode:

- **Create new schemas**: Import as new entries (duplicates renamed automatically)
- **Merge with existing schemas**: Add fields to existing schemas with matching names

Additional options:
- **Skip duplicates** (Create mode): Don't import schemas that already exist
- **Overwrite existing fields** (Merge mode): Replace existing fields with same name
- **Save as template**: Save selected schemas for future reuse

### Step 4: Import

1. Review the import progress
2. See detailed results with success/error feedback
3. View all imported schemas in a summary table
4. Start a new import or exit

### Template Management

Click the "Templates" button in the header to:
- View all saved templates
- Load a template for quick import
- Delete templates you no longer need

Templates are stored in browser localStorage and persist across sessions.

## API Integration

### GraphQL Queries

The app uses the following GraphQL operations:

```graphql
# Fetch brands
query GetBrands($first: Int!, $after: String)

# Fetch libraries for a brand
query GetLibraries($brandId: ID!, $first: Int!, $after: String)

# Fetch metadata schemas for a library
query GetMetadataSchemas($libraryId: ID!, $first: Int!, $after: String)

# Create a metadata schema
mutation CreateMetadataSchema($input: CreateMetadataSchemaInput!)
```

All queries support pagination and will automatically fetch all pages.

### Error Handling

The app includes comprehensive error handling:
- Network errors with retry logic
- Validation errors before import
- Detailed error messages for failed imports
- Success/warning messages for partial imports

## Components Reference

### SourceSelector

Allows users to select a source brand and library.

**Props:**
- `selectedBrand` - Currently selected brand
- `selectedLibrary` - Currently selected library
- `onBrandChange` - Callback when brand changes
- `onLibraryChange` - Callback when library changes
- `onNext` - Callback to proceed to next step

### SchemaSelector

Displays schemas in a searchable table with selection.

**Props:**
- `libraryId` - Source library ID
- `libraryName` - Library display name
- `availableSchemas` - Array of available schemas
- `selectedSchemas` - Array of selected schema IDs
- `onSchemasLoaded` - Callback when schemas are loaded
- `onToggleSchema` - Callback to toggle schema selection
- `onSelectAll` - Callback to select all schemas
- `onDeselectAll` - Callback to deselect all schemas
- `onNext` - Callback to proceed
- `onBack` - Callback to go back

### ImportOptions

Configuration interface for import settings.

**Props:**
- `options` - Current import options
- `selectedSchemasCount` - Number of selected schemas
- `onOptionsChange` - Callback when options change
- `onNext` - Callback to start import
- `onBack` - Callback to go back

### ImportProgress

Shows import progress and results.

**Props:**
- `importState` - Current import state (loading/success/error)
- `onStartOver` - Callback to start a new import
- `onBack` - Callback to go back

### TemplateManager

Modal for managing saved templates.

**Props:**
- `open` - Whether modal is open
- `onClose` - Callback to close modal
- `onLoadTemplate` - Callback when template is loaded

## Services Reference

### graphql.service.ts

Handles all GraphQL operations:
- `initializeGraphQLClient(endpoint, token)` - Initialize client
- `fetchAllBrands()` - Get all brands with pagination
- `fetchAllLibraries(brandId)` - Get all libraries for a brand
- `fetchAllMetadataSchemas(libraryId)` - Get all schemas
- `createMetadataSchema(libraryId, schema)` - Create a schema
- `batchCreateMetadataSchemas(libraryId, schemas, onProgress)` - Batch create

### template.service.ts

Manages template storage (localStorage):
- `getAllTemplates()` - Get all templates
- `getTemplateById(id)` - Get specific template
- `createTemplate(name, schema, description)` - Save new template
- `updateTemplate(id, updates)` - Update template
- `deleteTemplate(id)` - Delete template
- `exportTemplates()` - Export as JSON
- `importTemplates(jsonData, merge)` - Import from JSON

### schema.service.ts

Schema operations and validation:
- `validateSchema(schema)` - Validate before import
- `mergeSchemaFields(dest, source, overwrite)` - Merge fields
- `generateUniqueName(baseName, existing)` - Generate unique names
- `importSchemas(libraryId, schemas, mode, options, onProgress)` - Import schemas

## Design Decisions

### Why localStorage for templates?

Templates are stored in the browser's localStorage for:
- **Simplicity**: No backend required
- **Performance**: Instant access
- **Privacy**: Data stays on user's machine
- **Portability**: Easy to export/import as JSON

For production, consider migrating to a backend API.

### Why not use Context API everywhere?

The app uses a custom hook (`useAppState`) that encapsulates state management. This provides:
- **Better type safety** with TypeScript
- **Easier testing** - can test the hook independently
- **Flexibility** - easy to migrate to Redux/Zustand if needed
- **Simplicity** - no provider nesting

### Desktop-focused design

The app is optimized for desktop use because:
- Metadata schema management is typically an admin task
- Tables and multi-column layouts work better on larger screens
- The target users (Frontify admins) primarily work on desktop

## Fondue Components Used

- **Layout**: `Box`, `Flex`, `Divider`
- **Typography**: `Text`, `Heading`
- **Forms**: `Button`, `TextInput`, `Checkbox`, `Select`
- **Feedback**: `LoadingCircle`, `LoadingBar`, `Badge`
- **Overlays**: `Dialog`
- **Icons**: `IconCheckMark`, `IconCross`, `IconExclamationMarkTriangle`, and more
- **Theme**: `ThemeProvider`

All components are styled consistently with Frontify's design language.

## Future Enhancements

Potential improvements:

- [ ] Add drag-and-drop schema reordering
- [ ] Implement undo/redo functionality
- [ ] Add schema preview before import
- [ ] Support for bulk template operations
- [ ] Export/import schemas as CSV
- [ ] Add search and filtering for templates
- [ ] Implement schema comparison/diff view
- [ ] Add user preferences and settings
- [ ] Support for scheduled imports
- [ ] Integration with Frontify webhooks

## Troubleshooting

### "GraphQL client not initialized"

Make sure you've entered a valid API token on the configuration screen.

### "Failed to fetch brands/libraries/schemas"

Check:
1. Your API token has the required permissions
2. The API endpoint is correct
3. Network connectivity is working
4. CORS is properly configured

### Templates not persisting

Check:
1. Browser localStorage is enabled
2. Not in private/incognito mode
3. No browser extensions blocking localStorage

### Import fails silently

Check the browser console for detailed error messages. Common issues:
- Invalid schema structure
- Missing required fields
- Duplicate field names within a schema

## Contributing

This app is part of the Fondue monorepo. To contribute:

1. Create a new branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

This app is created for Frontify and uses the Fondue design system.

## Support

For issues or questions:
- Check the [Fondue documentation](https://fondue-components.frontify.com)
- Review the Frontify API documentation
- Contact the Frontify support team

---

Built with ❤️ using the Fondue Design System
