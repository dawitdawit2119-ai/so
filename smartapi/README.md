# Project Setup Guide

## Overview

This repository is a **NestJS monorepo** built with **Turborepo** and managed  using  **pnpm**.

It contains multiple applications that share a common PostgreSQL database and internal dependencies.

---

## Prerequisites

Before starting, make sure the following are installed::

- Node.js (recommended latest LTS version)
- pnpm
- PostgreSQL

Install pnpm globally if not already installed:

```bash
npm install -g pnpm
```

---

## Database Setup

Create a PostgreSQL database instance.

Then create the required schemas:

```sql
CREATE SCHEMA iam;
CREATE SCHEMA record;
CREATE SCHEMA chronicle;
CREATE SCHEMA dms;
CREATE SCHEMA performance;
CREATE SCHEMA booking;
```

These schemas are required by the applications.

---

## Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Update the `.env` file with your local configuration values.

Make sure all variables from `.env.example` are provided before running the applications.

---

## Install Dependencies

### 1. Install root dependencies

Run at the root of the repository:

```bash
pnpm install
```

### 2. Install dependencies inside each application

Navigate to each application directory and install dependencies:

```bash
cd apps/server/<app-name>
pnpm install
```

Repeat this for all applications inside the `apps` directory.

---

## Important Startup Order

> **IAM application must be started first**

The IAM application should be running before any other application because other services depend on its database relationships.

---

## Running Applications

From the root of the repository, you can start applications using:

### Development mode

```bash
pnpm run start:dev
```

### Production mode

```bash
pnpm run start
```

You may also run commands inside a specific application if needed.

---

## Notes

- This repository uses Turborepo workspace structure.
- Ensure PostgreSQL is running before starting the applications.
- Verify `.env` values carefully before startup.
