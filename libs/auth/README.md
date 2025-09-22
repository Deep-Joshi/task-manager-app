# Auth Library

This library provides authentication and authorization utilities for the Secure Task Manager application.

## Overview

The auth library provides:

- **JWT Guards**: Authentication guards for protecting routes
- **Role Decorators**: Decorators for role-based access control
- **DTOs**: Data Transfer Objects for JWT payload and authentication
- **Guards**: Custom guards for implementing security policies

## Key Components

### Guards
- `JwtGuard`: Validates JWT tokens and authenticates users
- `RolesGuard`: Enforces role-based access control

### Decorators
- `@Roles()`: Decorator to specify required roles for endpoints

### DTOs
- `JwtDto`: JWT payload structure for token validation

## Building

Run `nx build auth` to build the library.

## Running unit tests

Run `nx test auth` to execute the unit tests via [Jest](https://jestjs.io).

## Usage

### Protecting Routes with JWT

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtGuard } from '@secure-task-manager-app/auth';

@Controller('protected')
@UseGuards(JwtGuard)
export class ProtectedController {
  @Get()
  getProtectedData() {
    return { message: 'This is protected data' };
  }
}
```

### Role-based Access Control

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtGuard, RolesGuard, Roles } from '@secure-task-manager-app/auth';
import { RoleType } from '@secure-task-manager-app/data';

@Controller('admin')
@UseGuards(JwtGuard, RolesGuard)
export class AdminController {
  @Get()
  @Roles(RoleType.ADMINISTRATOR)
  getAdminData() {
    return { message: 'Admin only data' };
  }
}
```
