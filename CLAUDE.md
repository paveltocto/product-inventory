# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build Commands

```bash
npm run dev      # Start development server
npm run build    # Production build (TypeScript + Vite)
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

## Environment Variables

Copy `.env.example` to `.env` and configure:
- `VITE_CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
- `VITE_CLOUDINARY_UPLOAD_PRESET` - Cloudinary unsigned upload preset

Firebase config is hardcoded in `src/shared/infrastructure/firebase.ts`.

## Architecture

React + TypeScript product inventory app using **Hexagonal Architecture** (Ports and Adapters).

### Project Structure

```
src/
├── modules/products/    # Product feature module (hexagonal layers below)
│   ├── domain/          # Entities and port interfaces
│   ├── application/     # Use cases
│   ├── infrastructure/  # Firebase/Cloudinary adapters
│   └── presentation/    # React components, context, hooks, pages
├── shared/              # Cross-cutting concerns
│   ├── components/      # Reusable UI (Button, Navbar)
│   └── infrastructure/  # Firebase initialization
└── App.tsx              # Router setup
```

### Dependency Flow

```
Presentation → Application → Domain ← Infrastructure
```

**Domain Layer**: Pure TypeScript interfaces (`ProductRepository`, `ImageService`) with no dependencies.

**Application Layer**: Use cases (`CreateProductUseCase`, `DeleteProductUseCase`, `SearchProductsUseCase`) orchestrate domain logic.

**Infrastructure Layer**: Adapters implement domain ports (`FirebaseProductRepository`, `CloudinaryImageService`).

**Presentation Layer**: `ProductProvider` wires up dependencies and exposes them via `useProducts` hook.

### Adding New Features

For new modules, follow the same hexagonal structure under `src/modules/<feature>/`. Shared components go in `src/shared/components/`.

## Routing

- `/` - Product list
- `/new` - Create product form
- `/product/:id` - Product detail view
