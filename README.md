# Staxa Demo — Remix + PostgreSQL Contact Manager

A fullstack contact manager application built with **Remix** and **PostgreSQL 16**, designed for deployment on the [Staxa PaaS platform](https://staxa.dev).

## Tech Stack

- **Framework**: Remix (with Vite)
- **Runtime**: Node.js 20
- **Database**: PostgreSQL 16
- **ORM**: Raw SQL via `pg`
- **Styling**: Vanilla CSS

## Features

- Full CRUD for contacts (name, email, phone, notes)
- Server-side rendering with Remix loaders and actions
- Form validation (server-side)
- Health check endpoint (`GET /healthz`)
- Auto-migration and seed data on first startup

## Local Development

### Prerequisites

- Node.js 20+
- PostgreSQL 16 running locally

### Setup

```bash
# Install dependencies
npm install

# Set the database URL
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/remix_postgres"

# Create the database
createdb remix_postgres

# Start the dev server
npm run dev
```

The app will be available at `http://localhost:3000`.

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `PORT` | No | `3000` | Port the server listens on |

## Docker

### Build

```bash
docker build -t staxa-demo-remix-postgres .
```

### Run

```bash
docker run -e DATABASE_URL="postgresql://postgres:postgres@host.docker.internal:5432/remix_postgres" -p 3000:3000 staxa-demo-remix-postgres
```

## Deployment on Staxa

This app is designed for deployment on Staxa. The platform will:

1. Build the Docker image using the included `Dockerfile`
2. Inject the `DATABASE_URL` environment variable at runtime
3. Route traffic to port 3000

No additional configuration is needed.
