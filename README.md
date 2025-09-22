# Secure Task Manager App

A comprehensive task management system built with modern web technologies, featuring robust security and role-based access control. This application allows teams to manage tasks efficiently while maintaining strict organizational boundaries and user permissions.

## Overview

The Secure Task Manager App is designed to help organizations manage their tasks with granular control over who can access what. Built as a full-stack application using Angular and NestJS, it provides a secure, scalable solution for task management with the following key features:

- **Role-based Access Control**: Three distinct user roles (Administrator, Manager, Developer) with different permission levels
- **Organizational Hierarchy**: Support for multi-level organizational structures with proper access scoping
- **Real-time Task Management**: Drag-and-drop Kanban board for intuitive task organization
- **Audit Logging**: Comprehensive logging of all user actions for security and compliance
- **JWT Authentication**: Secure token-based authentication system
- **Responsive Design**: Works seamlessly across desktop and mobile devices

## Database Schema

The application uses a well-structured database schema with the following entities and relationships:

![Entity Relationship Diagram](apps/api/docs/entity-relationship-diagram/entity-relationship-diagram.png)

### Key Entities:

- **User**: Individual users with email authentication, assigned to organizations and roles
- **Organization**: Hierarchical organizational structure with parent-child relationships
- **Role**: User roles (Administrator, Manager, Developer) with specific permissions
- **Permission**: Granular permissions defining what actions can be performed on resources
- **Task**: Work items with status tracking, categories, and organizational association
- **Log**: Comprehensive audit trail of all system activities and user actions

### Relationships:

- Users belong to Organizations and have assigned Roles
- Roles have multiple Permissions defining access levels
- Tasks are associated with Organizations and can be managed by users with appropriate permissions
- Logs track all user activities with detailed context including user roles and request information

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database
- npm or yarn

### Installation

First, clone the repository and install the necessary dependencies:

```bash
# Clone the repository
git clone <repository-url>
cd secure-task-manager-app

# Install all dependencies
npm install
```

### Environment Setup

Before running the application, you'll need to configure your environment variables. Create a `.env` file in the `apps/api/` directory with the following configuration:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=secure_task_manager

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
JWT_EXPIRES_IN=24h

# Server Configuration
NODE_ENV=development
PORT=3000
```

**Important**: Make sure to change the JWT secret to a secure value in production environments.

### Running the Applications

Once you've configured your environment, you can start both the backend and frontend applications:

**Start the Backend API:**
```bash
npx nx serve api
```
The API server will be available at: http://localhost:3000/api

**Start the Frontend Dashboard:**
```bash
npx nx serve dashboard
```
The web application will be available at: http://localhost:4200

**Database Setup:**
1. Create a PostgreSQL database named `secure_task_manager`
2. Update the `.env` file with your actual database credentials
3. The application will automatically create all necessary tables when it starts up

## Architecture Overview

### NX Monorepo Layout

This project uses NX monorepo architecture for the following benefits:
- **Code sharing** between frontend and backend
- **Consistent tooling** across all applications
- **Atomic changes** that span multiple applications
- **Dependency management** and build optimization

```
├── apps/
│   ├── dashboard/          # Angular frontend application
│   └── api/               # NestJS backend application
├── libs/
│   ├── auth/              # Authentication & authorization library
│   └── data/              # Shared data models and entities
```

### Shared Libraries/Modules

**`libs/auth/`** - Authentication & Authorization
- JWT guards and strategies
- Role-based decorators
- Permission utilities
- Shared across both frontend and backend

**`libs/data/`** - Data Models & Entities
- TypeORM entities
- DTOs and enums
- Database schemas
- Shared type definitions

### Technology Stack

**Frontend (Dashboard):**
- Angular 20 with TypeScript
- Angular CDK for drag-and-drop
- Tailwind CSS for styling

**Backend (API):**
- NestJS with TypeScript
- TypeORM for database operations
- PostgreSQL database
- JWT authentication with Passport

## Data Model Explanation

### Database Schema

The application uses a hierarchical organization model with role-based access control:

**Core Entities:**
- **User** - System users with email/password authentication
- **Organization** - Hierarchical organizations (parent-child relationships)
- **Role** - User roles (Administrator, Manager, Developer)
- **Permission** - Granular permissions for resources and actions
- **Task** - Tasks assigned to organizations
- **Log** - Audit trail for all user actions

### Entity Relationships

```
Organization (1) ──→ (N) User
Organization (1) ──→ (N) Task
User (N) ──→ (1) Role
Role (1) ──→ (N) Permission
User (1) ──→ (N) Log
```

### Key Fields

**User Entity:**
- `id`, `email`, `password` (hashed), `organizationId`, `roleId`

**Organization Entity:**
- `id`, `name`, `parentOrgId` (for hierarchy)

**Task Entity:**
- `id`, `title`, `description`, `status`, `category`, `organizationId`

**Role Entity:**
- `id`, `name` (Administrator, Manager, Developer)

**Permission Entity:**
- `id`, `action` (CREATE, READ, UPDATE, DELETE), `resource` (TASK, LOG), `roleId`


## Access Control Implementation

### Role-Based Access Control (RBAC)

The system implements a three-tier role hierarchy:

**Administrator:**
- Full access to all endpoints
- Can create tasks in their organization and all child organizations
- Can view and manage all tasks across organizations
- Can delete tasks
- Can view audit logs

**Manager:**
- Can create, read, and update tasks
- Can only create tasks in their current organization
- Cannot delete tasks
- Cannot view audit logs

**Developer:**
- Read-only access to tasks
- Can only view tasks within their organization scope
- Cannot create, update, or delete tasks

### Organization Hierarchy

Organizations support parent-child relationships:
- Users can access tasks from their assigned organization
- Administrators can access tasks from child organizations
- Managers are restricted to their direct organization only

### JWT Authentication Integration

**Authentication Flow:**
1. User provides email/password
2. System validates credentials and returns JWT token
3. JWT contains user ID, email, and role information
4. All subsequent requests include JWT in Authorization header

**JWT Payload:**
```json
{
  "sub": "user_id",
  "email": "user@amazing.com",
  "iat": 1234567890,
  "exp": 1234654290
}
```

**Access Control Guards:**
- `JwtGuard` - Validates JWT token
- `RolesGuard` - Checks user role permissions
- `@Roles()` decorator - Specifies required roles for endpoints

## API Documentation

### OpenAPI Specification

The complete API specification is available in OpenAPI 3.0 format:
- **OpenAPI Spec**: [`apps/api/docs/openapi-spec/openapi.yml`](apps/api/docs/openapi-spec/openapi.yml)

### Base URL
```
http://localhost:3000/api
```

### Authentication
All endpoints require JWT authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Endpoints

#### Tasks

##### Get All Tasks
**GET** `/tasks`

Retrieves a list of all tasks accessible to the authenticated user.

**Authorization:** Administrator, Manager, Developer

**Response:**
- **200 OK** - List of tasks
```json
[
  {
    "id": 1,
    "title": "Build login page",
    "description": "Implement UI and API integration",
    "category": "Feature",
    "status": "Todo",
    "organizationId": 101
  }
]
```

**Example Request:**
```bash
curl -X GET "http://localhost:3000/api/tasks" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json"
```

##### Create New Task
**POST** `/tasks`

Creates a new task in the system.

**Authorization:** Administrator, Manager
- **Administrators**: Can create tasks in their assigned organization and all child organizations
- **Managers**: Can only create tasks in their current organization

**Request Body:**
```json
{
  "title": "Build login page",
  "description": "Implement UI and API integration",
  "category": "Feature",
  "status": "Todo",
  "organizationId": 101
}
```

**Response:**
- **201 Created** - Task successfully created
```json
{
  "id": 1,
  "title": "Build login page",
  "description": "Implement UI and API integration",
  "category": "Feature",
  "status": "Todo",
  "organizationId": 101
}
```

- **400 Bad Request** - Validation error

**Example Request:**
```bash
curl -X POST "http://localhost:3000/api/tasks" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build login page",
    "description": "Implement UI and API integration",
    "category": "Feature",
    "status": "Todo",
    "organizationId": 101
  }'
```

##### Update Task
**PUT** `/tasks/{id}`

Updates an existing task by ID.

**Authorization:** Administrator, Manager
- **Administrators**: Can update tasks in their assigned organization and all child organizations
- **Managers**: Can only update tasks in their current organization

**Path Parameters:**
- `id` (integer, required) - ID of the task to update

**Request Body:**
```json
{
  "id": 1,
  "title": "Build login page",
  "description": "Update login flow",
  "category": "Feature",
  "status": "InProgress",
  "organizationId": 101
}
```

**Response:**
- **200 OK** - Task successfully updated
```json
{
  "id": 1,
  "title": "Build login page",
  "description": "Update login flow",
  "category": "Feature",
  "status": "InProgress",
  "organizationId": 101
}
```

- **400 Bad Request** - Validation error
- **404 Not Found** - Task not found

**Example Request:**
```bash
curl -X PUT "http://localhost:3000/api/tasks/1" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "title": "Build login page",
    "description": "Update login flow",
    "category": "Feature",
    "status": "InProgress",
    "organizationId": 101
  }'
```

##### Delete Task
**DELETE** `/tasks/{id}`

Deletes a task by ID.

**Authorization:** Administrator only

**Path Parameters:**
- `id` (integer, required) - ID of the task to delete

**Response:**
- **204 No Content** - Task successfully deleted
- **404 Not Found** - Task not found

**Example Request:**
```bash
curl -X DELETE "http://localhost:3000/api/tasks/1" \
  -H "Authorization: Bearer <your-jwt-token>"
```

##### Get Audit Logs
**GET** `/audit-log`

Retrieves audit logs for monitoring and compliance purposes.

**Authorization:** Administrator only

**Response:**
- **200 OK** - List of audit logs
```json
[
  {
    "id": 1,
    "timestamp": "2024-01-15T10:30:00.000Z",
    "requestId": "req-123",
    "level": "INFO",
    "userId": 1,
    "userRole": "Administrator",
    "message": "User created a new task",
    "tags": ["task", "create"]
  }
]
```

**Example Request:**
```bash
curl -X GET "http://localhost:3000/api/audit-log" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json"
```

### Data Models

#### TaskCategory
Enumeration of task categories:
- `Feature` - New feature development
- `Bug` - Bug fix
- `Spike` - Research or investigation
- `Task` - General task

#### TaskStatus
Enumeration of task statuses:
- `Todo` - Task not started
- `InProgress` - Task in progress
- `Blocked` - Task blocked by dependencies
- `Done` - Task completed

#### TaskResponseDTO
Complete task object returned by the API:
```json
{
  "id": 1,
  "title": "Build login page",
  "description": "Implement UI and API integration",
  "category": "Feature",
  "status": "Todo",
  "organizationId": 101
}
```

#### CreateTaskDTO
Object for creating new tasks:
```json
{
  "title": "Build login page",
  "description": "Implement UI and API integration",
  "category": "Feature",
  "status": "Todo",
  "organizationId": 101
}
```

#### UpdateTaskDTO
Object for updating existing tasks:
```json
{
  "id": 1,
  "title": "Build login page",
  "description": "Update login flow",
  "category": "Feature",
  "status": "InProgress",
  "organizationId": 101
}
```

### Error Handling

The API returns standard HTTP status codes:

- **200 OK** - Request successful
- **201 Created** - Resource created successfully
- **204 No Content** - Request successful, no content returned
- **400 Bad Request** - Invalid request data
- **401 Unauthorized** - Authentication required
- **403 Forbidden** - Insufficient permissions
- **404 Not Found** - Resource not found
- **500 Internal Server Error** - Server error

## Contributing

We welcome contributions to the Secure Task Manager App! Here's how you can get involved:

### Getting Started

1. **Fork the repository** and clone your fork locally
2. **Create a feature branch** for your changes: `git checkout -b feature/your-feature-name`
3. **Make your changes** and ensure they follow our coding standards
4. **Write tests** for any new functionality
5. **Run the test suite** to ensure everything passes: `nx test`
6. **Commit your changes** with clear, descriptive commit messages
7. **Push to your fork** and create a pull request

### Development Guidelines

- Follow the existing code style and patterns
- Ensure all tests pass before submitting
- Update documentation for any new features
- Keep commits focused and atomic
- Write meaningful commit messages

### Reporting Issues

If you find a bug or have a feature request, please:
1. Check existing issues first
2. Create a new issue with a clear description
3. Include steps to reproduce for bugs
4. Provide context and expected behavior

## Contributors

| Name | Email | Role |
|------|-------|------|
| Deep Joshi | deep.joshi07@outlook.com | Senior Developer |
