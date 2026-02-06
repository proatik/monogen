# Monogen

Monorepo generator for full-stack TypeScript projects.

## Quick Start

```bash
# Clone the repo
git clone https://github.com/proatik/monogen.git

cd monogen

# Install & build
bun install

bun run build

# Generate a new project
bun dist/main.js new my-app
```

## Usage

### Interactive Mode

```bash
bun dist/main.js new my-app
```

### Non-Interactive Mode

```bash
bun dist/main.js new my-app \
  --database postgres \
  --features auth,user,scalar,health \
  --skip-install
```

## Options

| Flag | Description |
|------|-------------|
| `--database`, `-d` | Database type (`postgres` or `mongodb`) |
| `--features`, `-f` | Comma-separated features |
| `--path`, `-p` | Output directory |
| `--web` | Include Next.js frontend |
| `--skip-install` | Skip `bun install` |
| `--skip-git` | Skip git initialization |

## Available Features

| Feature | Description |
|---------|-------------|
| `auth` | JWT authentication |
| `mfa` | Multi-factor auth (TOTP) |
| `user` | User management |
| `rbac` | Role-based access control |
| `email` | Email service |
| `redis` | Redis caching |
| `queue` | BullMQ job queues |
| `scalar` | API documentation |
| `audit` | Audit logging |
| `health` | Health checks |

## Generated Stack

- **Monorepo:** Turborepo + Bun
- **Backend:** NestJS + Fastify
- **Database:** PostgreSQL/TypeORM or MongoDB/Mongoose
- **Frontend:** Next.js + React (optional)
- **Validation:** Zod
