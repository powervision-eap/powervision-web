# Setup Guide - PowerVision Web

## Prerequisites

Before setting up the PowerVision Web frontend, ensure you have the following installed:

- **Node.js 24.11.1** — Use nvm for version management. Run `nvm use` to activate the correct version from `.nvmrc`.
- **npm 10.x or higher** — Comes with Node.js
- **Git (latest)** — For cloning and version control
- **PowerVision Backend** — Running at `http://localhost:3000`. See `../powervision-backend` for setup instructions.
- **Docker** (optional) — For containerized development and deployment

## Quick Start

### 1. Set Node Version and Install Dependencies

```bash
# Navigate to the project directory
cd powervision-web

# Activate the correct Node version (reads from .nvmrc)
nvm use

# Install dependencies
npm install
```

### 2. Configure Environment Variables

Copy the example environment file and configure it:

```bash
cp .env.example .env.local
```

Edit `.env.local` with the following variables:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_ENV=development

# Real-time notifications (optional)
NEXT_PUBLIC_SIGNALR_URL=

# Server-side API calls
BACKEND_API_URL=http://localhost:3000

# Session management
SESSION_SECRET=your-dev-secret

# API security
API_SECRET_KEY=your-api-key

# Optional: Azure Entra ID SSO (for staging/production)
AZURE_AD_CLIENT_ID=
AZURE_AD_CLIENT_SECRET=
AZURE_AD_TENANT_ID=
```

**Important Notes:**
- `NEXT_PUBLIC_*` variables are exposed to the browser (use for non-sensitive config)
- `SESSION_SECRET` and `API_SECRET_KEY` are server-only (never expose to client)
- For production: Use strong, randomly-generated secrets
- Never commit `.env.local` to Git (it's in `.gitignore`)

### 3. Start Development Server

```bash
npm run dev
```

Open your browser and navigate to: **http://localhost:3001**

The development server will automatically reload when you make changes.

**Note:** The backend must be running at `http://localhost:3000` for API calls to work. Currently, all dashboard pages use mock data. To wire pages to the real backend, see "API Integration Pattern" in the Development Guide.

## Development Commands

Essential commands for day-to-day development:

```bash
# Start development server with hot reload
npm run dev

# Build for production (standalone Next.js output)
npm run build

# Start production server (requires npm run build first)
npm start

# Run ESLint to check code quality
npm run lint

# Fix automatically fixable linting issues
npm run lint -- --fix

# Run Jest unit tests
npm run test

# Run Jest in watch mode (re-run on file changes)
npm run test -- --watch

# Generate test coverage report
npm run test -- --coverage

# Run Playwright E2E tests
npm run test:e2e

# Run Playwright tests in UI mode (interactive)
npm run test:e2e -- --ui

# Check TypeScript type errors
npm run type-check

# Analyze bundle size
npm run build && npm run analyze
```

## Environment Variables Reference

### Frontend (Client-Side)

```bash
# API endpoint for frontend HTTP requests
NEXT_PUBLIC_API_URL=http://localhost:3000

# Application environment (controls feature flags, error reporting)
NEXT_PUBLIC_APP_ENV=development|staging|production

# Azure SignalR connection string (for real-time chat/notifications)
NEXT_PUBLIC_SIGNALR_URL=https://<service-name>.service.signalr.net/client
```

### Backend (Server-Side Only)

```bash
# URL for server-side API calls (can differ from client-side)
BACKEND_API_URL=http://localhost:3000

# Session cookie encryption secret (must be >32 characters for production)
SESSION_SECRET=your-secure-random-string

# API endpoint authentication key
API_SECRET_KEY=your-api-key
```

### Azure Entra ID SSO (Optional)

```bash
# Microsoft Azure app registration credentials (for SSO)
AZURE_AD_CLIENT_ID=<app-id>
AZURE_AD_CLIENT_SECRET=<client-secret>
AZURE_AD_TENANT_ID=<tenant-id>
```

## Backend Connection

### Overview

- **Frontend**: Runs on `http://localhost:3001` (Next.js dev server)
- **Backend**: Runs on `http://localhost:3000` (NestJS API)
- **Auth**: Cookie-based (httpOnly, Secure, SameSite)
- **CORS**: Backend must allow frontend origin in `ALLOWED_ORIGINS` env var

### Configuration

The API client is defined in `src/lib/api.ts`:

```typescript
// Uses NEXT_PUBLIC_API_URL to construct requests
// Includes credentials: 'include' for cookie-based auth
// Auto-refreshes token on 401 response
```

### Troubleshooting Backend Connection

If you see `CORS errors` or `Backend not responding`:

1. **Verify backend is running:**
   ```bash
   curl http://localhost:3000/health
   ```

2. **Check ALLOWED_ORIGINS in backend .env:**
   ```bash
   ALLOWED_ORIGINS=http://localhost:3001
   ```

3. **Verify NEXT_PUBLIC_API_URL is correct:**
   ```bash
   # In .env.local
   NEXT_PUBLIC_API_URL=http://localhost:3000
   ```

4. **Clear browser cookies and restart dev server:**
   ```bash
   npm run dev
   ```

## Docker Setup

### Build Docker Image

```bash
# Build image from project root
docker build -t powervision-web:latest .

# Verify image was created
docker images | grep powervision-web
```

### Run Docker Container

```bash
# Run container with environment variables
docker run \
  -p 3001:3000 \
  --env-file .env.local \
  powervision-web:latest
```

Open your browser to: **http://localhost:3001**

### Docker Compose (Recommended for Local Dev)

Create a `docker-compose.yml` file:

```yaml
version: '3.8'

services:
  frontend:
    build: .
    ports:
      - "3001:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:3000
      NEXT_PUBLIC_APP_ENV: development
      BACKEND_API_URL: http://backend:3000
    depends_on:
      - backend

  backend:
    image: powervision-backend:latest
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://user:password@db:5432/powervision
      ALLOWED_ORIGINS: http://frontend:3000
    depends_on:
      - db

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: powervision
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
```

Then run:

```bash
docker-compose up -d
```

## Azure Environment Setup

PowerVision supports three separate environments with different configuration:

### Development (Local)

- Backend: Local instance at `http://localhost:3000`
- Database: Local PostgreSQL
- Azure Services: Mock or local alternatives
- Data: Development/test data only

Setup:
```bash
npm run dev
# Uses .env.local
```

### Staging

- Backend: Azure staging environment
- Database: Azure Database for PostgreSQL (staging instance)
- Azure Services: Staging service instances
- Data: Test data only (no production data)
- CORS: Includes staging frontend URL

Setup:
```bash
cp .env.staging .env.local
npm run build
docker build -t powervision-web:staging .
```

### Production

- Backend: Azure production environment
- Database: Azure Database for PostgreSQL (production instance)
- Azure Services: Production service instances
- Data: Real production data
- Security: All security measures enforced (HTTPS, HSTS, etc.)

Setup:
```bash
cp .env.production .env.local
npm run build
docker build -t powervision-web:prod .
```

### SOC 2 Compliance Notes

- **Separate credentials per environment** — Never share tokens or secrets across environments
- **No production data in dev/staging** — Use anonymized test data only
- **Environment segregation** — Different Azure subscriptions/resource groups for each tier
- **Access control** — Production credentials in Key Vault, staging in separate vault
- **Audit logging** — All API calls logged; monitor via Application Insights

## Troubleshooting

### Port Already in Use

If you get "Port 3001 already in use":

```bash
# Find and kill process using port 3001
lsof -ti:3001 | xargs kill -9

# Or use npx to find it
npx lsof -i :3001
```

### Node Version Mismatch

If you see errors about Node version:

```bash
# Install the correct version
nvm install 24.11.1

# Verify installation
nvm use 24.11.1
node --version  # Should output v24.11.1

# Use it for this project
nvm use
```

### npm Install Fails

```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Backend Not Responding (API Calls Fail)

Checklist:
1. Is backend running? `curl http://localhost:3000/health`
2. Is `NEXT_PUBLIC_API_URL` set to `http://localhost:3000`?
3. Is `ALLOWED_ORIGINS` in backend `.env` set to `http://localhost:3001`?
4. Check browser Network tab for CORS errors
5. Restart frontend: `npm run dev`

### CORS Errors in Browser Console

```
Access to XMLHttpRequest at 'http://localhost:3000' from origin 'http://localhost:3001'
has been blocked by CORS policy
```

Fix in backend `.env`:
```bash
ALLOWED_ORIGINS=http://localhost:3001
```

Then restart the backend.

### Cookies Not Being Sent

If auth requests fail with 401:

1. Verify backend sets `Set-Cookie` header in responses
2. Check cookie is marked `HttpOnly` and `SameSite=Lax`
3. Frontend API client includes `credentials: 'include'` (should be automatic)
4. Check browser DevTools → Application → Cookies

### TypeScript Errors in IDE

If you see red squiggles but `npm run type-check` passes:

1. Ensure TypeScript version matches: `npm ls typescript`
2. Reload VS Code window: `Cmd+Shift+P` → "Developer: Reload Window"
3. Check tsconfig.json in project root

### Tests Fail After Setup

```bash
# Run tests with detailed output
npm test -- --verbose

# Run specific test file
npm test -- path/to/test.spec.ts

# Clear jest cache
npm test -- --clearCache
```

## Next Steps

1. **Read the Development Guide** — See [Development Guide](./development.md) for coding standards, component patterns, and API integration.

2. **Explore the Codebase** — Check `src/` directory structure and review `CLAUDE.md` for architecture overview.

3. **Start a Feature Branch** — Create a new branch: `git checkout -b feature/PV-123-your-feature`

4. **Review the Design System** — Check `src/styles/design-system.ts` and `docs/PowerVision_Design_System.pdf` for UI components and color tokens.

5. **Wire Your First API Endpoint** — Follow the pattern in "API Integration Pattern" (Development Guide) to replace mock data with real backend calls.

6. **Run Tests and Lint** — Before committing: `npm test && npm run lint && npm run type-check`

7. **Create a Pull Request** — Push your branch and create a PR. Ensure CI passes before merging.

## Additional Resources

- **Backend Setup**: `../powervision-backend/docs/GUIDES/setup.md`
- **API Endpoints**: `../powervision-backend/docs/API/endpoints.md`
- **Architecture Overview**: `../powervision-backend/docs/CODEMAPS/INDEX.md`
- **User Stories**: `../reference/final/POWERVISION_USER_STORIES.md`
- **Service Agreement**: `../reference/final/PowerVision_Service_Agreement.pdf`
- **Design System**: `docs/PowerVision_Design_System.pdf`
