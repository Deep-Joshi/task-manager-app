# Data Library

This library contains the core data models, entities, DTOs, and enums for the Secure Task Manager application.

## Overview

The data library provides:

- **Domain Entities**: Core business entities (User, Organization, Role, Task, Permission, Log)
- **DTOs**: Data Transfer Objects for API communication
- **Enums**: Type-safe enumerations for roles, permissions, task statuses, and log levels
- **Infrastructure Entities**: Database-specific entity definitions

## Key Components

### Domain Entities
- `User`: User account information with organization and role associations
- `Organization`: Hierarchical organizational structure
- `Role`: User roles (Administrator, Manager, Developer)
- `Task`: Task management with status and category tracking
- `Permission`: Granular access control permissions

### Infrastructure Entities
- `Log`: Audit logging for system activities

### Enums
- `RoleType`: User role definitions
- `PermissionAction`: CRUD operations (Create, Read, Update, Delete)
- `PermissionResource`: Resource types (Task, Log)
- `TaskStatus`: Task lifecycle states (Todo, InProgress, Blocked, Done)
- `TaskCategory`: Task classification (Feature, Bug, Spike, Task)
- `LogLevel`: Log severity levels (Info, Warn, Error, Debug)

## Building

Run `nx build data` to build the library.

## Running unit tests

Run `nx test data` to execute the unit tests via [Jest](https://jestjs.io).

## Usage

Import the required types and entities in your application:

```typescript
import { User, RoleType, TaskStatus } from '@secure-task-manager-app/data';
```
