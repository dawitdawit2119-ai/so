# Smart Office - User Management & OKR System

A comprehensive React + TypeScript + Vite application for managing users, records, and organizational key results (OKRs) with multi-language support (Amharic, English, and others).

## Project Overview

Smart Office is an enterprise-grade management system designed for organizations to:
- Manage user accounts and permissions
- Handle record management and document uploads
- Track organizational goals and OKRs (Objectives and Key Results)
- Support multi-language interfaces (Amharic, English, Somali, Tigrinya, Oromo, Afar)
- Provide role-based access control and audit logging

## Tech Stack

- **Frontend Framework**: React 19 with TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS with Radix UI components
- **State Management**: Redux Toolkit + React Query
- **Form Handling**: React Hook Form with Zod validation
- **Internationalization**: i18next with multi-language support
- **PDF Processing**: React PDF, jsPDF, PDF Merger
- **Date Handling**: date-fns, dayjs, Ethiopian Calendar support
- **Testing**: Jest with fast-check for property-based testing
- **Real-time**: Socket.io client

## Project Structure

```
src/
├── OKR/                          # OKR module
│   ├── components/
│   │   ├── Goals/               # Goals CRUD components
│   │   ├── Objectives/          # Objectives management
│   │   └── KeyResults/          # Key Results management
│   ├── hooks/                   # Custom hooks for OKR operations
│   ├── services/                # API integration
│   └── pages/                   # OKR pages
├── record-management/           # Record management module
│   ├── components/
│   ├── hooks/
│   ├── services/
│   └── pages/
├── external-portal/             # External portal for document submission
├── pages/                       # Main application pages
├── layout/                      # Layout components
├── locales/                     # i18n translation files
├── permissions.ts              # Permission definitions
└── App.tsx                      # Main app component
```

## Key Features

### User Management
- User account creation and management
- Role-based access control (RBAC)
- User archival and restoration
- Organization admin management
- Activity and audit logging

### Record Management
- Create, read, update, delete records
- Document upload and file management
- Record organization selection
- External portal for public submissions
- Bulk upload capabilities

### OKR System
- **Goals Management**: Create and manage organizational goals with bilingual support
- **Objectives**: Define strategic objectives aligned with plan years
- **Key Results**: Track measurable outcomes
- **Plan Years**: Organize goals by fiscal/planning periods
- **Positions**: Assign ownership to specific roles/positions
- **Weighted Goals**: Allocate percentage weights to goals within plan years

### Multi-Language Support
- Amharic (am)
- English (en)
- Somali (sm)
- Tigrinya (tg)
- Oromo (or)
- Afar (af)

### Additional Features
- Ethiopian calendar integration
- PDF generation and manipulation
- Real-time notifications via Socket.io
- Advanced dashboard with analytics
- Configuration management
- Content management system
- Escalation workflows

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Run linter
npm lint
```

The development server will start at `http://localhost:5173`

## OKR Goals Implementation

The Goals module provides complete CRUD functionality for managing organizational goals:

### Goal Schema
```typescript
interface Goal {
  id: string;
  name: {
    am: string;      // Amharic name
    en: string;      // English name
  };
  description: {
    am: string;      // Amharic description
    en: string;      // English description
  };
  planYearId: string;    // Reference to plan year
  positionId: string;    // Owner position (Director)
  weight: number;        // Percentage weight (0-100)
  createdAt?: string;
  updatedAt?: string;
}
```

### Components
- **GoalForm**: Create and edit goals with bilingual input
- **GoalList**: Display goals in table format with CRUD actions
- **GoalActions**: Action buttons and confirmation dialogs

### API Endpoints
```
GET    /okr/goals/plan-year/:planYearId    # List goals for plan year
GET    /okr/goals/:id                      # Get single goal
POST   /okr/goals                          # Create goal
PUT    /okr/goals/:id                      # Update goal
DELETE /okr/goals/:id                      # Delete goal
```

### Routes
- `/okr/plan-years/:planYearId/goals` - List goals
- `/okr/plan-years/:planYearId/goals/new` - Create goal
- `/okr/goals/:id/edit` - Edit goal

## Development Guidelines

### Code Style
- Use TypeScript for type safety
- Follow ESLint configuration
- Use Tailwind CSS for styling
- Implement proper error handling
- Add loading states for async operations

### Component Patterns
- Use functional components with hooks
- Implement proper TypeScript interfaces
- Use React Query for data fetching
- Leverage React Hook Form for forms
- Add proper accessibility attributes

### Testing
- Write unit tests for components and utilities
- Use property-based testing for core logic
- Test edge cases and error scenarios
- Maintain >80% code coverage for critical paths

### Internationalization
- Use `useTranslation` hook from react-i18next
- Add translation keys to all locale files
- Support bilingual forms where applicable
- Test with multiple languages

## Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm test             # Run tests
npm test:watch       # Run tests in watch mode
```

## Docker Support

The project includes Docker configuration for containerized deployment:

```bash
# Build Docker image
docker build -t smart-office .

# Run with Docker Compose
docker-compose up
```

## Documentation

- `RECORD_MANAGEMENT_STRUCTURE.md` - Record management system architecture
- `RECORD_MANAGEMENT_QUICK_REFERENCE.md` - Quick reference for record operations
- `BUILD_FIXES_SUMMARY.md` - Build and fix documentation

## Contributing

When implementing new features:
1. Follow the existing component patterns
2. Add proper TypeScript types
3. Include unit and property-based tests
4. Update translation files for new strings
5. Document API changes
6. Test with multiple languages

## License

Private project - All rights reserved
