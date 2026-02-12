# PowerVision Web

Employee Assistance Program (EAP) case management system - Web Frontend

## Overview

PowerVision Web is a modern, enterprise-grade web application built with Next.js 14, providing a comprehensive interface for managing employee assistance programs, case workflows, and provider networks.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS + Custom Design System
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod validation
- **Testing**: Jest + React Testing Library + Playwright
- **Container**: Docker + Azure Kubernetes Service

## Quick Start

### Prerequisites

- Node.js 24.11.1 (use `nvm use`)
- npm 10.x or higher

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

## Features

- **Authentication** - Secure login with OTP support
- **Dashboard** - Real-time statistics and activity monitoring
- **Account Management** - Corporate account and HR POC management
- **Employee Management** - Employee registration, bulk upload, and approvals
- **Case Management** - Case creation, tracking, and critical case handling
- **Hotline Management** - 24/7 hotline call logging and appointment booking
- **Provider Network** - Provider management, scheduling, and session tracking
- **Service Orders** - Service order processing and fulfillment
- **Reports** - Comprehensive reporting and analytics
- **Settings** - User preferences, security, and system configuration

## Documentation

- **[Setup Guide](docs/GUIDES/setup.md)** - Detailed installation and configuration
- **[Development Guide](docs/GUIDES/development.md)** - Development workflow and best practices
- **[Architecture](docs/CODEMAPS/INDEX.md)** - System architecture and design patterns

## Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm test             # Run unit tests
npm run test:e2e     # Run E2E tests with Playwright
npm run type-check   # TypeScript type checking
```

### Project Structure

```
src/
├── app/                 # Next.js App Router pages
│   ├── (auth)/         # Authentication pages
│   ├── (dashboard)/    # Protected dashboard pages
│   └── api/            # API routes
├── components/
│   ├── ui/             # Base UI components (20+ components)
│   └── modules/        # Feature-specific components
├── hooks/              # Custom React hooks
├── lib/                # Utilities and API client
├── stores/             # Zustand state stores
└── types/              # TypeScript type definitions
```

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run E2E tests
npm run test:e2e

# Generate coverage report
npm test -- --coverage
```

## Git Hooks

This project uses [Husky](https://typicode.github.io/husky/) and [lint-staged](https://github.com/okonet/lint-staged) to enforce code quality standards.

### Pre-commit

Runs automatically before each commit:

- ✓ ESLint with auto-fix (`.ts`, `.tsx` files)
- ✓ Prettier formatting (`.ts`, `.tsx`, `.css`, `.json`, `.md` files)
- ⚠️ TypeScript type check (warning only, does not block commit)

### Commit Message Validation

Enforces conventional commit format:

```
<type>(<scope>): <description>

Types: feat | fix | docs | style | refactor | test | chore | ci | perf | build | revert
Scope: optional, e.g. (auth), (cases), (ui)

Examples:
  feat(auth): add OTP verification flow
  fix(cases): resolve pagination offset bug
  chore: update dependencies
```

### Pre-push

Runs automatically before pushing to remote:

- ✅ Full unit test suite (817 tests)
- Blocks push if tests fail

### Bypassing Hooks

In rare cases where you need to bypass hooks:

```bash
# Skip pre-commit (not recommended)
git commit --no-verify

# Skip pre-push (not recommended)
git push --no-verify
```

**Note**: CI/CD will still run all checks, so bypassing hooks locally may cause pipeline failures.

## Docker

```bash
# Build image
docker build -t powervision-web:latest .

# Run container
docker run -p 3001:3000 powervision-web:latest
```

## Deployment

The application is deployed to Azure Kubernetes Service (AKS) with:

- Horizontal Pod Autoscaler (2-10 replicas)
- Azure Application Gateway (ingress)
- Azure Monitor (logging and metrics)

See [Deployment Guide](docs/GUIDES/deployment.md) for details.

## Compliance

This application is designed to comply with:

- **SOC 2 Type II** - Security, Availability, Confidentiality
- **ISO 27001** - Information Security Management
- **HIPAA** - Health Information Privacy (EAP data is PHI)
- **GDPR** - EU Data Protection

## License

Proprietary - PowerVision EAP

## Support

For questions or issues, contact the development team.
