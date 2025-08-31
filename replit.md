# Overview

This is a personal finance management application built as a full-stack web application. The app provides comprehensive financial tracking capabilities including transaction management, account monitoring, credit card tracking, bill management, and financial planning tools. It features a mobile-first design with a modern dark theme interface optimized for personal financial management.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Build Tool**: Vite for fast development and optimized production builds
- **Mobile-First Design**: Responsive layout with bottom navigation and floating action buttons

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with structured error handling
- **Development Setup**: Custom Vite integration for hot module replacement in development
- **Request Logging**: Custom middleware for API request/response logging

## Data Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless database
- **Schema Management**: Centralized schema definitions in shared directory
- **Validation**: Zod schemas for runtime type validation
- **Mock Data**: Comprehensive mock data system for development and testing

## Project Structure
- **Monorepo Layout**: Client, server, and shared code in organized directories
- **Shared Schema**: Common TypeScript types and Zod schemas shared between client and server
- **Asset Management**: Centralized asset handling with proper aliases
- **Development Tools**: TypeScript configuration with path mapping for clean imports

## Design System
- **Component Library**: Comprehensive UI component system with consistent styling
- **Dark Theme**: Primary dark theme with green accent colors
- **Charts**: Recharts integration for financial data visualization
- **Icons**: Lucide React for consistent iconography
- **Typography**: Inter font family for modern readability

## Core Features
- **Dashboard**: Financial overview with balance summaries and recent transactions
- **Transaction Management**: Full CRUD operations for financial transactions
- **Account Tracking**: Bank account management with balance monitoring
- **Credit Card Management**: Credit card tracking with limit monitoring
- **Bill Management**: Recurring bill tracking with due date alerts
- **Financial Planning**: Goal setting and expense projection tools

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle Kit**: Database migrations and schema management tools

## UI and Styling
- **Radix UI**: Headless UI primitives for accessible components
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Recharts**: Chart library for financial data visualization
- **Lucide React**: Icon library for consistent visual elements

## Development Tools
- **Vite**: Build tool with hot module replacement and optimized bundling
- **TypeScript**: Static type checking across the entire application
- **TanStack Query**: Data fetching and caching for API interactions
- **Wouter**: Lightweight routing library for single-page application navigation

## Validation and Forms
- **Zod**: Schema validation for runtime type safety
- **React Hook Form**: Form state management with validation integration
- **Class Variance Authority**: Type-safe component variant management

## Production Deployment
- **ESBuild**: Fast bundling for server-side code
- **PostCSS**: CSS processing with Tailwind CSS integration
- **Replit Integration**: Development environment optimization for Replit platform