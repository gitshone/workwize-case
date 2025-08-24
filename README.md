# Remote Workspace Management System

Web application for managing remote workspace bookings, built with Laravel 12 backend and React 19 frontend.

## 🏗️ System Architecture

### Backend (Laravel 12)
- **Framework**: Laravel 12 with PHP 8.2+
- **Database**: MySQL with Eloquent ORM
- **Authentication**: Laravel Sanctum for API token authentication
- **Documentation**: Swagger/OpenAPI with L5-Swagger
- **Development**: Laravel Sail (Docker) for consistent development environment

### Frontend (React 19)
- **Framework**: React 19 with TypeScript
- **Styling**: Tailwind CSS with custom design system
- **State Management**: React Context API
- **Routing**: React Router v6
- **HTTP Client**: Axios for API communication
- **Build Tool**: Create React App with PostCSS

## 🚀 Getting Started

### Prerequisites
- Docker and Docker Compose (for Laravel Sail)
- Node.js 18+ and npm
- Git

### Backend Setup
```bash
# Navigate to backend directory
cd api

# Install dependencies
composer install

# Copy environment file
cp .env.example .env

# Configure database in .env
DB_CONNECTION=mysql
DB_HOST=mysql
DB_PORT=3306
DB_DATABASE=workwize
DB_USERNAME=sail
DB_PASSWORD=password

# Start Laravel Sail
./vendor/bin/sail up -d

# Run migrations
./vendor/bin/sail artisan migrate

# Seed database with sample data
./vendor/bin/sail artisan db:seed

# Generate application key
./vendor/bin/sail artisan key:generate

# Generate Swagger documentation
./vendor/bin/sail artisan l5-swagger:generate
```

### Frontend Setup
```bash
# Navigate to frontend directory
cd web

# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build

# Format code with Prettier
npm run format
```

## 🏛️ Backend Architecture

### Key Features

#### 1. **Authentication & Authorization**
- **Laravel Sanctum**: Stateless API authentication with tokens
- **Role-based Access Control**: Admin and regular user roles
- **Policies**: Fine-grained authorization for workspaces and bookings
- **Middleware**: Admin-only route protection

#### 2. **API Resources & Swagger Documentation**
- **Laravel API Resources**: Standardized JSON API responses
- **Swagger/OpenAPI**: Interactive API documentation
- **Schema Definitions**: Request/response schemas defined in Resources
- **Auto-generated Docs**: Available at `/api/documentation`

#### 3. **Intelligent Caching**
- **Multi-level Caching**: System-wide, user-specific, and static data caching
- **Cache Keys**: Role-based and date-range-specific caching
- **Performance Optimization**: Reduces database load for analytics queries

#### 4. **Event-Driven Architecture**
- **Event Dispatching**: Automatic events for booking lifecycle
- **Email Notifications**: Customer notifications via Mailpit (development)
- **Extensible**: Easy to add new event listeners and actions

### API Endpoints

#### Authentication
```
POST /api/auth/register     # User registration
POST /api/auth/login        # User login
POST /api/auth/logout       # User logout
GET  /api/auth/me          # Get current user info
```

#### Workspaces
```
GET    /api/workspaces              # List workspaces (with filters)
POST   /api/workspaces              # Create new workspace
GET    /api/workspaces/{id}         # Get workspace details
PUT    /api/workspaces/{id}         # Update workspace
DELETE /api/workspaces/{id}         # Delete workspace
GET    /api/workspaces/{id}/availability # Check availability
```

#### Bookings
```
GET    /api/bookings                # List bookings (role-based)
POST   /api/bookings                # Create new booking
GET    /api/bookings/{id}           # Get booking details
PUT    /api/bookings/{id}           # Update booking
DELETE /api/bookings/{id}           # Delete booking
POST   /api/bookings/{id}/cancel    # Cancel booking
POST   /api/admin/bookings/{id}/accept   # Admin: Accept booking
POST   /api/admin/bookings/{id}/decline  # Admin: Decline booking
```

#### Analytics
```
GET /api/analytics                  # Role-based analytics data
```

### Database Schema

#### Users Table
- `id`, `name`, `email`, `password`, `is_admin`, `created_at`, `updated_at`

#### Workspaces Table
- `id`, `name`, `location`, `description`, `capacity`, `hourly_rate`, `amenities` (JSON), `is_active`, `image_url`, `created_at`, `updated_at`

#### Bookings Table
- `id`, `user_id`, `workspace_id`, `start_time`, `end_time`, `status`, `total_amount`, `created_at`, `updated_at`

## 🎨 Frontend Architecture

### Key Features

#### 1. **Responsive Design System**
- **Tailwind CSS**: Utility-first CSS framework
- **Custom Components**: Reusable UI components with consistent styling
- **Mobile-First**: Responsive design for all screen sizes
- **Design Tokens**: Consistent colors, spacing, and typography

#### 2. **State Management**
- **React Context API**: Global state for authentication and user data
- **Local State**: Component-specific state with React hooks
- **Optimized Rendering**: useCallback and useMemo for performance

#### 3. **Routing & Navigation**
- **React Router v6**: Client-side routing with nested routes
- **Protected Routes**: Role-based route protection
- **Dynamic Navigation**: Context-aware navigation menu

#### 4. **API Integration**
- **Centralized Service Layer**: All API calls through `api.ts`
- **Error Handling**: Consistent error handling and user feedback
- **Loading States**: Loading spinners and skeleton screens
- **Real-time Updates**: Optimistic updates for better UX

### Component Architecture

#### Authentication Flow
1. **Login/Register**: Form validation and API calls
2. **Token Storage**: Secure token storage in localStorage
3. **Route Protection**: Automatic redirects for unauthenticated users
4. **Context Updates**: Global state updates on auth changes

#### Dashboard System
1. **Role-based Content**: Different dashboards for admins and users
2. **Real-time Data**: Analytics and recent activity
3. **Quick Actions**: Direct links to common tasks
4. **Responsive Layout**: Adapts to different screen sizes

#### Booking Management
1. **Workspace Selection**: Filter and search workspaces
2. **Date/Time Picker**: React-datepicker for reliable date selection
3. **Validation**: Client-side and server-side validation
4. **Status Management**: Real-time status updates

#### Admin Features
1. **Workspace Management**: CRUD operations for workspaces
2. **Booking Oversight**: Accept/decline pending bookings
3. **System Analytics**: Comprehensive system statistics
4. **User Management**: View and manage user bookings

## 🔧 Code Quality

- **Prettier**: Automatic code formatting
- **ESLint**: Code quality and consistency
- **TypeScript**: Type safety and better developer experience