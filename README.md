# Notes App

A minimal multi-tenant notes application built with Next.js, Prisma, and shadcn/ui.

## Features

- **Multi-tenant Architecture**: Support for multiple organizations (tenants)
- **User Authentication**: JWT-based authentication with role-based access control
- **Notes Management**: Create, read, update, and delete notes
- **Plan-based Limits**: Free plan has note limits, Pro plan offers unlimited notes
- **Upgrade System**: Admins can upgrade their tenant to Pro plan
- **Modern UI**: Built with shadcn/ui components and Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **UI Components**: shadcn/ui, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with HTTP-only cookies
- **HTTP Client**: Axios
- **Notifications**: Sonner (toast notifications)

## Database Schema

### Models

- **Tenant**: Organizations with plans (FREE/PRO) and note limits
- **User**: Users belonging to tenants with roles (ADMIN/MEMBER)
- **Note**: Notes belonging to users and tenants

### Plans

- **FREE**: Limited to 3 notes per tenant
- **PRO**: Unlimited notes

## API Endpoints

### Authentication
- `POST /api/login` - User login

### Notes
- `GET /api/notes` - Get all notes for the user's tenant
- `POST /api/notes` - Create a new note (subject to plan limits)
- `GET /api/notes/[id]` - Get a specific note
- `PUT /api/notes/[id]` - Update a note
- `DELETE /api/notes/[id]` - Delete a note

### Tenants
- `POST /api/tenants/[slug]/upgrade` - Upgrade tenant to Pro (Admin only)

## Getting Started

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Set up environment variables**
   Create a `.env` file with:
   ```env
   DATABASE_URL="your-postgresql-connection-string"
   JWT_SECRET="your-jwt-secret"
   ```

3. **Set up the database**
   ```bash
   pnpm prisma migrate dev
   ```

4. **Start the development server**
   ```bash
   pnpm dev
   ```

5. **Access the application**
   Open [http://localhost:3000](http://localhost:3000) in your browser

## Test Credentials

After running the seed endpoint (`/api/sign-up`), you can use these test credentials:

### Acme Tenant
- **Admin**: `admin@acme.test` / `password`
- **User**: `user@acme.test` / `password`

### Globex Tenant
- **Admin**: `admin@globex.test` / `password`
- **User**: `user@globex.test` / `password`

## Usage

1. **Login**: Use the login page with test credentials
2. **Create Notes**: Click "Create New Note" on the dashboard
3. **Edit/Delete**: Use the edit/delete buttons on each note card
4. **Upgrade to Pro**: When note limit is reached, admins can upgrade the tenant
5. **Navigation**: Use the navbar to navigate between pages

## Key Features Demonstrated

### Approach
- Shared schema with a tenantId column

### Note Limit Enforcement
- Free plan users are limited to 3 notes per tenant
- When limit is reached, a prominent upgrade notification appears
- Only admins can perform the upgrade

### Multi-tenant Isolation
- Users can only see notes from their own tenant
- All operations are scoped to the user's tenant

### Role-based Access
- Different UI elements for admins vs regular users
- Upgrade functionality restricted to admins

### Modern UX
- Toast notifications for all actions
- Responsive design
- Loading states and error handling
- Clean, professional interface
