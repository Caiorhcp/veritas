# NestJS architecture

## 1. Entry points

Never forget the fundamental root files (e.g. app.module.ts, app.controller.ts, app.service.ts).

## 2. Module integration

The main module (AppModule) MUST be planned to import ALL feature modules (AuthModule, UserModule, etc.) so the API is not left orphaned.

## 3. Tests

Always plan automated test files (.spec.ts, unit tests) suited to the generated controllers and services.

## 4. Dependencies

Plan and list ALL dependencies in the 'dependencies_to_install' array, including typings (e.g. bcrypt, @types/bcrypt, uuid, @types/uuid, passport-jwt).

## 5. DTOs

If you plan Controllers and Services, plan their separate DTOs (e.g. login.dto.ts) and make sure to create them.
