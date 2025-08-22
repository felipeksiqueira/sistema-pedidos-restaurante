# Overview

This is a restaurant ordering system built as a full-stack web application. The system allows customers to scan QR codes at restaurant tables to view menus, place orders, and track order status. It also includes a staff dashboard for managing orders and updating their status throughout the preparation and delivery process.

The application features a modern, mobile-first design with Brazilian-themed styling (green and gold color scheme) and supports multiple payment methods including PIX, credit/debit cards, digital wallets, and cash payments at the counter.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with table-specific URLs
- **State Management**: React Context for cart management, TanStack Query for server state
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom Brazilian-themed color palette
- **Mobile Support**: Mobile-first responsive design with touch-friendly interfaces

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Development**: Hot reloading with Vite middleware in development
- **Production**: Compiled with esbuild for optimal performance
- **API Design**: RESTful endpoints with JSON responses

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Relational design with tables for restaurants tables, menu items, orders, and order items
- **Development Storage**: In-memory storage implementation for development/testing
- **Migrations**: Drizzle Kit for database schema management

## Core Business Logic
- **Table Management**: QR code generation and table identification system
- **Menu System**: Categorized menu items (pratos, bebidas, sobremesas) with availability tracking
- **Order Processing**: Multi-step order workflow from creation to delivery
- **Cart Management**: Client-side cart with persistent state across navigation
- **Order Tracking**: Real-time status updates from "recebido" to "entregue"

## Authentication and Authorization
- **Current Implementation**: No authentication system (public access)
- **Table Access**: URL-based table identification via QR codes
- **Staff Access**: Unprotected staff dashboard at `/staff` endpoint

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting (@neondatabase/serverless)
- **Connection**: PostgreSQL connection via DATABASE_URL environment variable

## UI and Component Libraries
- **Radix UI**: Comprehensive set of accessible UI primitives for complex components
- **Lucide React**: Icon library providing consistent iconography
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Class Variance Authority**: Type-safe variant API for component styling

## Development and Build Tools
- **Vite**: Fast build tool and development server with HMR support
- **TypeScript**: Type safety across frontend, backend, and shared code
- **Drizzle Kit**: Database schema management and migration tools
- **ESBuild**: Fast JavaScript bundler for production builds

## Form and Data Management
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema parsing
- **TanStack Query**: Server state management with caching and synchronization
- **Date-fns**: Date manipulation and formatting utilities

## Replit Integration
- **Development Banner**: Replit-specific development environment integration
- **Runtime Error Overlay**: Enhanced error reporting in development
- **Cartographer**: Replit's code mapping and navigation tool