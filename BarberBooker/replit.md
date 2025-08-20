# Nando Corte - Barbershop Booking System

## Overview

Nando Corte is a complete web-based booking system for barbershop services featuring a client-facing booking interface and administrative dashboard. The system allows customers to schedule appointments without requiring registration, while providing administrators with comprehensive booking management capabilities. The application is built with a traditional client-server architecture using vanilla JavaScript for the frontend and Node.js with Express for the backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend uses a vanilla JavaScript approach with separate HTML pages for different user interfaces:
- **Client Interface** (`index.html`): Public booking form with service selection, date/time validation, and responsive design
- **Admin Interface** (`admin.html`): Protected administrative dashboard for booking management
- **Styling**: CSS3 with responsive design patterns and Font Awesome icons
- **Client-Side Logic**: JavaScript classes (`BookingSystem`, `AdminPanel`) handle form interactions, API communication, and UI state management

### Backend Architecture
The backend follows a RESTful API design pattern:
- **Framework**: Express.js with middleware for CORS, sessions, and JSON parsing
- **Authentication**: Session-based authentication for admin users with bcrypt password hashing
- **Database Layer**: PostgreSQL with connection pooling and custom query methods
- **API Structure**: RESTful endpoints for booking operations and admin management
- **Environment Configuration**: Separate development and production configurations

### Data Storage
The system uses PostgreSQL as the primary database:
- **Bookings Table**: Stores customer appointments with status tracking (pending/confirmed/canceled)
- **Schema Management**: Automated table creation with proper indexing and triggers
- **Connection Management**: Database connection pooling with error handling and automatic reconnection

### Authentication and Authorization
- **Admin Authentication**: Username/password login with session management
- **Session Security**: HTTP-only cookies with configurable security settings for production
- **Access Control**: Protected admin routes with middleware authentication checks
- **Password Security**: bcrypt hashing for credential storage

## External Dependencies

### Core Technologies
- **Node.js Runtime**: JavaScript server environment
- **Express.js**: Web framework for API development
- **PostgreSQL**: Relational database for data persistence

### Authentication & Security
- **bcrypt**: Password hashing and verification
- **express-session**: Session management middleware

### Database Integration
- **pg (node-postgres)**: PostgreSQL client library
- **@neondatabase/serverless**: Neon database serverless connection (partial implementation detected)
- **drizzle-orm**: Type-safe database ORM (partial implementation detected)

### Frontend Libraries
- **Font Awesome**: Icon library for UI elements
- **Fetch API**: Native browser API for HTTP requests

### Development & Deployment
- **cors**: Cross-origin resource sharing middleware
- **dotenv**: Environment variable management
- **ws**: WebSocket library for database connections

### Hosting & Infrastructure
- **Netlify**: Frontend hosting platform (configured but requires domain setup)
- **Node.js Hosting Service**: Backend deployment (requires configuration)
- **Neon Database**: Serverless PostgreSQL hosting (partial integration)

The system is designed to be deployed with a separated frontend/backend architecture, where the frontend can be hosted on static hosting services like Netlify while the backend runs on Node.js-compatible hosting platforms.