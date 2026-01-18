# MediOps - Hyperlocal Pharmacy Support Platform

## Overview

MediOps is a SaaS web application designed as a hyperlocal pharmacy support platform. It provides pharmacy owners and staff with tools to manage their operations including customer management, inventory tracking, order processing, and business analytics. The application features a clean, professional UI optimized for non-technical pharmacy users, with full mobile responsiveness.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Forms**: React Hook Form with Zod resolver for validation
- **Charts**: Recharts for dashboard analytics visualization

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints defined in shared routes configuration
- **Build Process**: Custom build script using esbuild for server bundling and Vite for client

### Authentication System
- **Provider**: Replit Auth (OpenID Connect based)
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **User Roles**: Role-based access control with "owner" and "staff" roles per pharmacy

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Validation**: Drizzle-Zod for generating Zod schemas from database tables
- **Database**: PostgreSQL (configured via DATABASE_URL environment variable)
- **Migrations**: Drizzle Kit for schema migrations (stored in /migrations)

### Project Structure
```
├── client/           # React frontend application
│   └── src/
│       ├── components/   # UI components including Shadcn/ui
│       ├── hooks/        # Custom React hooks for data fetching
│       ├── pages/        # Page components (Dashboard, Customers, etc.)
│       └── lib/          # Utilities and query client setup
├── server/           # Express backend
│   ├── routes.ts     # API route definitions
│   ├── storage.ts    # Database operations interface
│   └── replit_integrations/auth/  # Authentication handlers
├── shared/           # Shared code between client and server
│   ├── schema.ts     # Drizzle database schema
│   ├── routes.ts     # API route type definitions
│   └── models/       # Shared data models
└── migrations/       # Database migration files
```

### Key Design Decisions

1. **Shared Type Safety**: The `/shared` directory contains schema and route definitions used by both client and server, ensuring type consistency across the stack.

2. **Pharmacy-Centric Multi-tenancy**: Each user is associated with a pharmacy through the userRoles table. All data operations are scoped to the user's pharmacy.

3. **Onboarding Flow**: New authenticated users without a pharmacy are redirected to an onboarding wizard before accessing the main application.

4. **Component-Based Forms**: Reusable form components (CustomerForm, ProductForm) with built-in validation using Zod schemas derived from database tables.

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via DATABASE_URL environment variable
- **Session Storage**: Sessions table for persistent session management

### Authentication
- **Replit Auth**: OpenID Connect authentication provider
- **Required Environment Variables**: 
  - `DATABASE_URL` - PostgreSQL connection string
  - `SESSION_SECRET` - Secret for session encryption
  - `ISSUER_URL` - OIDC issuer URL (defaults to Replit)
  - `REPL_ID` - Replit deployment identifier

### Third-Party Libraries
- **Radix UI**: Accessible UI primitive components
- **Recharts**: Data visualization for dashboard analytics
- **date-fns**: Date formatting utilities
- **Passport.js**: Authentication middleware for Express