# SoulServe - Food Donation Platform

## Overview
SoulServe is a comprehensive food donation platform that connects food donors with recipients and volunteers. The application helps reduce food waste while fighting hunger in communities by facilitating easy food donations, requests, and deliveries.

## Project Architecture

### Tech Stack
- **Frontend**: React 18 with TypeScript, Vite
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL (via Drizzle ORM)
- **UI Framework**: Shadcn UI + Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **Routing**: Wouter

### Key Features
1. **User Authentication**: Role-based access (donors, recipients, volunteers, admin)
2. **Food Listings**: Donors can create, manage, and track food donations
3. **Browse & Request**: Recipients can browse available food and make requests
4. **Delivery Tracking**: Volunteers can manage and track food deliveries in real-time
5. **User Dashboard**: Personalized dashboards based on user roles
6. **Profile Management**: Users can update their information and preferences

### Database Schema
- **users**: User accounts with roles (donor, recipient, volunteer, admin)
- **food_listings**: Food donation listings with details, expiry, location
- **requests**: Food requests made by recipients
- **deliveries**: Delivery tracking with status updates

### Design System
- **Primary Color**: Green (#2D7A4D) - represents growth, sustainability, and community
- **Typography**: Open Sans for readability and accessibility
- **Components**: Shadcn UI components with custom SoulServe branding
- **Responsive Design**: Mobile-first approach with breakpoints for tablet and desktop

## Project Structure
```
client/
  src/
    components/     # Reusable UI components
    pages/          # Application pages/routes
    lib/            # Utility functions and configs
    hooks/          # Custom React hooks
server/
  routes.ts         # API route handlers
  storage.ts        # Storage interface and implementations
  app.ts            # Express application setup
shared/
  schema.ts         # Shared database schema and types
```

## User Roles
- **Donor**: Creates and manages food listings, tracks donations
- **Recipient**: Browses available food, makes requests
- **Volunteer**: Manages food deliveries, updates delivery status
- **Admin**: Platform administration and oversight

## Recent Changes
- **2025-11-25**: Complete frontend implementation with all pages and components
  - Implemented landing page with hero section and features
  - Created authentication flows (login/signup)
  - Built role-specific dashboards
  - Implemented food listing creation and management
  - Added browse functionality for recipients
  - Created delivery tracking interface
  - Implemented profile management
  - Set up responsive navigation with sidebar

## User Preferences
- Maintain the existing SoulServe green color scheme
- Keep the clean, accessible design with good contrast
- Ensure mobile-first responsive design
- Focus on user-friendly, intuitive interfaces

## Next Steps
1. Implement backend API endpoints for all features
2. Set up PostgreSQL database with migrations
3. Connect frontend to backend with proper error handling
4. Add real-time updates for delivery tracking
5. Implement comprehensive testing
