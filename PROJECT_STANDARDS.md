# eProc Mobile — Permanent Project Development Instructions

## 1. Project Overview

You are working on the **eProc Mobile Application**, a vendor-facing mobile application for an existing Laravel-based eProcurement platform.

### Technology Stack

- React Native
- Expo
- TypeScript
- Expo Router
- Axios
- TanStack Query
- Zustand
- React Hook Form
- Zod
- Expo SecureStore

Use the versions already established in the project's `package.json` and Expo SDK compatibility requirements. Never upgrade or downgrade the Expo SDK or React Native version without an explicit reason and approval.

### Application Targets

- Android
- iOS

### Application Users

The initial application is exclusively for registered vendors.

### Backend

Connect to the existing Laravel eProcurement application through its existing or newly provided mobile-compatible JSON APIs.

Do not create a new backend or duplicate existing business logic in React Native.

### Design Direction

Follow the existing eProcurement web application's visual identity.

Maintain consistency with its:
- Brand colors
- Typography
- Button styles
- Form styling
- Border radius
- Status colors
- Spacing
- Overall visual language

Do not introduce an unrelated design system.

---

## 2. Mandatory Project Architecture

Follow a feature-based, component-driven architecture.

Use this structure as the project's standard:

```text
eproc-mobile/
│
├── app/
│   ├── _layout.tsx
│   │
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   ├── signup.tsx
│   │   ├── forgot-password.tsx
│   │   └── reset-password.tsx
│   │
│   └── (app)/
│       ├── _layout.tsx
│       └── index.tsx
│
├── src/
│   │
│   ├── components/
│   │   ├── ui/
│   │   │   ├── AppButton.tsx
│   │   │   ├── AppText.tsx
│   │   │   ├── AppInput.tsx
│   │   │   ├── AppCard.tsx
│   │   │   ├── AppIcon.tsx
│   │   │   ├── AppCheckbox.tsx
│   │   │   ├── AppRadio.tsx
│   │   │   ├── AppSwitch.tsx
│   │   │   ├── AppSelect.tsx
│   │   │   ├── AppDivider.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── forms/
│   │   │   ├── FormField.tsx
│   │   │   ├── FormSection.tsx
│   │   │   ├── FormActions.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── layout/
│   │   │   ├── AppScreen.tsx
│   │   │   ├── AppHeader.tsx
│   │   │   ├── KeyboardWrapper.tsx
│   │   │   └── index.ts
│   │   │
│   │   └── feedback/
│   │       ├── AppLoader.tsx
│   │       ├── EmptyState.tsx
│   │       ├── ErrorState.tsx
│   │       ├── AppToast.tsx
│   │       └── index.ts
│   │
│   ├── features/
│   │   └── auth/
│   │       ├── api/
│   │       │   └── auth.api.ts
│   │       │
│   │       ├── components/
│   │       │   ├── AuthHeader.tsx
│   │       │   ├── PasswordInput.tsx
│   │       │   └── AuthFooter.tsx
│   │       │
│   │       ├── hooks/
│   │       │   └── useAuth.ts
│   │       │
│   │       ├── screens/
│   │       │   ├── LoginScreen.tsx
│   │       │   ├── SignupScreen.tsx
│   │       │   ├── ForgotPasswordScreen.tsx
│   │       │   └── ResetPasswordScreen.tsx
│   │       │
│   │       ├── schemas/
│   │       │   └── auth.schema.ts
│   │       │
│   │       └── types/
│   │           └── auth.types.ts
│   │
│   ├── services/
│   │   ├── api/
│   │   │   ├── client.ts
│   │   │   ├── endpoints.ts
│   │   │   └── api.types.ts
│   │   │
│   │   └── storage/
│   │       └── secure-storage.ts
│   │
│   ├── theme/
│   │   ├── colors.ts
│   │   ├── spacing.ts
│   │   ├── typography.ts
│   │   ├── radius.ts
│   │   └── index.ts
│   │
│   ├── hooks/
│   ├── store/
│   ├── types/
│   ├── utils/
│   └── config/
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
│
├── .env
├── .env.example
├── .gitignore
├── app.json
├── package.json
├── tsconfig.json
└── PROJECT_STANDARDS.md
```

This is the baseline architecture. Additional directories should only be introduced when they serve an actual requirement.

Do not create empty placeholder folders or unnecessary abstraction layers.

---

## 3. Architecture Responsibilities

### app/

Responsible exclusively for:
- Expo Router navigation.
- Route definitions.
- Navigation layouts.
- Authentication route protection.
- Application route grouping.

Do not implement business logic or large UI components directly inside route files.

Route files should import and render their respective feature screens.

### src/components/

Contains globally reusable components.

These components must not depend on individual business features.

For example:
- AppButton
- AppInput
- AppCard
- FormField
- AppLoader

A component should be reusable across authentication, RFQ, Tender, Vendor and other modules.

### src/features/

Contains feature-specific application logic.

Every new business module must follow the same internal structure:

```text
feature-name/
├── api/
├── components/
├── hooks/
├── screens/
├── schemas/
└── types/
```

Only create directories that are actually needed by the feature.

### src/services/

Contains shared infrastructure:
- API client.
- API configuration.
- Secure storage.
- Shared service integrations.

Never implement Axios requests directly inside screens or UI components.

### src/theme/

Contains centralized design tokens.

No arbitrary color, spacing or typography values should be scattered throughout the application.

---

## 4. Component Development Standards

Reusable components are mandatory.

### General Rules

1. Every reusable UI block must have its own component.
2. Use TypeScript interfaces or types for component props.
3. Components must support configurable properties through props.
4. Avoid duplicated styles and repeated UI implementations.
5. Use consistent naming conventions.
6. Use React Native `StyleSheet` for component styling.
7. Avoid unnecessary component nesting.
8. Components must support accessibility.
9. Components must work on both Android and iOS.
10. Avoid platform-specific implementations unless required.

### Button Standard

All buttons must use the shared `AppButton`.

It should support:
- Primary
- Secondary
- Outline
- Danger
- Loading
- Disabled
- Full width
- Custom styling where justified

Never create independent button styles inside individual screens.

### Input Standard

All form inputs must use shared components.

Inputs should support:
- Label
- Placeholder
- Required indicator
- Error message
- Helper text
- Disabled state
- Read-only state
- Left/right icons
- Secure text entry
- Keyboard configuration

### Form Standard

Use:
- React Hook Form
- Zod
- Shared FormField
- Shared input components
- Shared FormActions

Validation schemas must be maintained separately from the UI.

---

## 5. Design System Standards

Create a centralized theme based on the existing eProc web application.

Use these files:

```text
theme/
├── colors.ts
├── spacing.ts
├── typography.ts
├── radius.ts
└── index.ts
```

Rules:

- Never randomly introduce new brand colors.
- Maintain consistent typography hierarchy.
- Use standardized spacing values.
- Use consistent input heights and button heights.
- Maintain consistent border radius.
- Use clear error, success, warning and information states.
- Ensure adequate contrast.
- Support different screen sizes.
- Account for Android and iOS safe areas.
- Ensure keyboard-aware form layouts.

Do not introduce gradients, shadows, animations or decorative elements unless they fit the existing eProc design language.

---

## 6. API Integration Standards

The application must communicate with the existing Laravel backend.

Use Axios for HTTP communication and TanStack Query for server state.

Rules:

1. Centralize the API base URL.
2. Centralize API endpoint definitions.
3. Implement request and response interceptors where required.
4. Handle API errors consistently.
5. Handle authentication tokens securely.
6. Use Expo SecureStore for sensitive authentication data.
7. Never store authentication tokens in AsyncStorage.
8. Do not hardcode production API URLs.
9. Use environment variables for environment-specific configuration.
10. Keep API functions inside their respective feature's `api/` directory.
11. Define request and response types using TypeScript.
12. Handle loading, success, empty and error states.

Do not assume Laravel endpoint names or response structures.

Inspect existing backend API documentation or request the actual API details before implementing integration.

Do not invent authentication endpoints.

---

## 7. Authentication Development Scope

The first development milestone is authentication.

Implement these screens:

### Login
- Email / vendor identifier.
- Password.
- Show/hide password.
- Remember-me option only if supported by backend requirements.
- Login button.
- Forgot password navigation.
- Sign-up navigation.
- Validation messages.
- API loading and error states.

### Sign-up
- Vendor registration fields.
- Required field validation.
- Email and mobile validation.
- Password and confirmation.
- Terms and conditions acceptance.
- Registration success and failure states.

Actual fields must be based on existing eProc vendor registration requirements.

Do not invent vendor registration fields.

### Forgot Password
- Email or registered identifier.
- Validation.
- Submit request.
- Success and error feedback.

### Reset Password
- Reset token or verification mechanism as required by Laravel.
- New password.
- Confirm password.
- Password visibility controls.
- Validation.
- Successful reset feedback.

Authentication must be implemented in a way that allows additional protected vendor screens to be introduced later.

---

## 8. Code Quality Standards

Follow these rules throughout the project:

- TypeScript strict mode.
- No unnecessary `any`.
- No duplicated business logic.
- No oversized components.
- No API requests inside presentation components.
- No hardcoded credentials or tokens.
- No unnecessary dependencies.
- No unnecessary global state.
- No direct manipulation of native DOM APIs.
- No circular imports.
- No unused files or dependencies.
- No unexplained magic values.

Use meaningful names and keep functions focused on one responsibility.

---

## 9. Development Workflow — Mandatory

Before implementing any new feature or making architectural changes:

1. Inspect the existing project structure.
2. Read this `PROJECT_STANDARDS.md`.
3. Check existing reusable components.
4. Check existing theme tokens.
5. Check existing hooks and services.
6. Reuse existing implementations wherever possible.
7. Identify exactly which files need to be created or modified.
8. Explain the planned changes before making significant architectural modifications.
9. Implement the changes following the established structure.
10. Run TypeScript checks and Expo Doctor when appropriate.
11. Verify Android and iOS compatibility.
12. Report created, modified and removed files.

Never replace an existing implementation without first understanding its purpose.

Never restructure the entire project for a small feature request.

Prefer minimal, focused changes.

---

## 10. Instructions for Future Development

Whenever a new feature is requested:

- Follow the existing project architecture.
- Do not introduce a different architectural pattern.
- Reuse global components.
- Reuse theme tokens.
- Keep feature-specific components within their feature.
- Keep navigation files lightweight.
- Keep business logic separate from presentation.
- Follow existing TypeScript conventions.
- Maintain backward compatibility wherever possible.

If a new reusable component is needed, first check whether an existing component can be extended.

If a new dependency is required, explain why it is needed before introducing it.

If an architectural change is necessary, explain the benefit and potential impact.

---

## 11. Current Development Priority

Work in the following order:

**Phase 1 — Foundation**
- Inspect the existing Expo project.
- Establish the folder structure.
- Configure path aliases.
- Configure theme tokens.
- Configure shared API infrastructure.
- Configure TanStack Query.
- Configure navigation layouts.

**Phase 2 — Reusable UI Library**
- AppButton.
- AppText.
- AppInput.
- PasswordInput.
- AppCard.
- AppSelect.
- AppCheckbox.
- AppRadio.
- AppSwitch.
- FormField.
- FormSection.
- FormActions.
- AppScreen.
- AppHeader.
- KeyboardWrapper.
- AppLoader.
- EmptyState.
- ErrorState.

**Phase 3 — Authentication**
- Login.
- Sign-up.
- Forgot Password.
- Reset Password.
- Authentication API integration.
- Secure token storage.
- Authentication navigation flow.

**Phase 4 — Future Vendor Modules**
- Vendor Dashboard.
- RFQ.
- Commercial Tender.
- Vendor Negotiation.
- Purchase Orders.
- GRN.
- Vendor Profile.

Do not start Phase 4 until the authentication foundation is sufficiently complete.

---

## 12. Final Development Principle

The project must remain understandable to a developer joining the team for the first time.

Prefer:

- Simple over complicated.
- Reusable over duplicated.
- Consistent over individually styled.
- Feature-based over scattered.
- Typed over loosely structured.
- Maintainable over unnecessarily clever.

**Every implementation must follow this document unless an explicit architectural decision is made to change it.**

This document is the single source of truth for the eProc Mobile project's development structure and coding conventions.