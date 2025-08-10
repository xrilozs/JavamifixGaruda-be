# TypeScript Setup for Express.js Backend

This document explains how to use TypeScript in this Express.js backend project.

## Project Structure

```
backend/
├── src/                    # TypeScript source files
│   ├── app.ts             # Main application entry point
│   ├── sequelize.ts       # Database configuration
│   ├── types/             # TypeScript type definitions
│   │   └── index.ts
│   ├── models/            # Sequelize models
│   ├── controllers/       # Route controllers
│   ├── routes/            # Express routes
│   ├── services/          # Business logic services
│   ├── middlewares/       # Express middlewares
│   ├── helpers/           # Utility functions
│   └── repositories/      # Data access layer
├── dist/                  # Compiled JavaScript (generated)
├── tsconfig.json          # TypeScript configuration
├── nodemon.json           # Nodemon configuration
└── package.json           # Dependencies and scripts
```

## Available Scripts

### Development
```bash
# Start development server with hot reload
npm start

# Alternative development command
npm run dev

# Build TypeScript to JavaScript
npm run build
```

### Production
```bash
# Build and start production server
npm run build
npm run start-prod

# Using PM2
npm run pm2:start
```

## TypeScript Features

### 1. Type Safety
- All Express routes, controllers, and models are fully typed
- Database models use Sequelize with TypeScript
- API responses have proper type definitions

### 2. Path Mapping
The project uses TypeScript path mapping for cleaner imports:
```typescript
// Instead of relative imports
import { Response } from '../../../models/BasicResponse';

// Use path mapping
import { Response } from '@/models/BasicResponse';
```

### 3. Environment Configuration
TypeScript configuration supports different environments:
- Development: `NODE_ENV=development`
- Production: `NODE_ENV=production`

## Key TypeScript Files

### 1. Types (`src/types/index.ts`)
Contains all TypeScript interfaces and types:
- `CustomRequest`, `CustomResponse` - Express request/response types
- `Customer`, `EsimRedemption` - Database model types
- `ApiResponse` - Standard API response format

### 2. Models (`src/models/`)
Sequelize models with TypeScript:
```typescript
import { DataTypes, Model } from 'sequelize';

class EsimRedemptionModel extends Model {
  public id!: string;
  public customer_id!: string;
  // ... other properties
}
```

### 3. Controllers (`src/controllers/`)
Typed Express controllers:
```typescript
export async function createEsimRedemption(
  req: CustomRequest,
  res: CustomResponse,
  next: CustomNextFunction
): Promise<void> {
  // Implementation
}
```

## Development Workflow

1. **Start Development Server**:
   ```bash
   npm start
   ```

2. **Make Changes**: Edit TypeScript files in `src/`

3. **Automatic Compilation**: TypeScript is compiled on-the-fly during development

4. **Build for Production**:
   ```bash
   npm run build
   ```

## Configuration Files

### TypeScript Config (`tsconfig.json`)
- Target: ES2020
- Module: CommonJS
- Strict mode enabled
- Path mapping configured
- Source maps enabled

### Nodemon Config (`nodemon.json`)
- Watches `src/` directory
- Executes TypeScript files directly
- Ignores test files

## Best Practices

1. **Always use types**: Define interfaces for all data structures
2. **Use path mapping**: Import using `@/` prefix for cleaner code
3. **Handle errors properly**: Use try-catch blocks with proper typing
4. **Validate input**: Use TypeScript to ensure data integrity
5. **Document APIs**: Use JSDoc comments for better IDE support

## Migration from JavaScript

The project has been migrated from JavaScript to TypeScript:

1. **Models**: Converted to use Sequelize with TypeScript
2. **Controllers**: Added proper request/response typing
3. **Routes**: Converted to TypeScript with proper imports
4. **Helpers**: Added type annotations for all functions
5. **Configuration**: Updated for TypeScript compilation

## Troubleshooting

### Common Issues

1. **Module not found errors**: Ensure all imports use correct paths
2. **Type errors**: Check that all variables have proper type annotations
3. **Compilation errors**: Run `npm run build` to see detailed error messages

### Getting Help

- Check TypeScript documentation: https://www.typescriptlang.org/
- Review Express.js TypeScript guide: https://expressjs.com/en/guide/using-middleware.html
- Sequelize TypeScript documentation: https://sequelize.org/docs/v6/other-topics/typescript/ 