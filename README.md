# Project Bootstrapping Kit

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

An AI-powered project initializer that transforms raw ideas into a production-ready development workspace.

## Overview

Developers often start projects with information scattered across ChatGPT conversations, research PDFs, Notion pages, and random notes. AI coding agents perform significantly better when this information is logically structured and organized. 

**Project Bootstrapping Kit** automates this organization. Instead of beginning with code, developers begin with context. The application gathers information from various sources and generates structured documentation, architecture decisions, implementation plans, and AI agent instructions that coding agents can immediately understand.

## Features

- **Context Collector:** Gathers information from conversations, documents, URLs, and existing codebases.
- **Documentation Generator:** Automatically generates essential markdown files (`README.md`, `PRODUCT.md`, `PRD.md`, `ARCHITECTURE.md`, `ROADMAP.md`, etc.).
- **Agent Rules Generator:** Creates specialized instructions and rules for AI agents (Cursor, Claude, Copilot, etc.).
- **Direct ZIP Streaming:** Fast, on-demand downloading of the generated project workspace as a ZIP file without leaving unnecessary artifacts on disk.

## Tech Stack

- **Frontend:** Next.js (App Router, Turbopack), React, TailwindCSS
- **Backend:** NestJS, TypeScript
- **Database / Cache:** PostgreSQL (for storing generated markdown), Redis (for BullMQ background jobs)
- **AI Processing:** Ollama (running `qwen2.5:1.5b`) for localized, fast document generation
- **Infrastructure:** Docker Compose (Postgres, Redis, MinIO, Ollama)

## Getting Started

### Prerequisites
- Node.js (v20+ recommended)
- Docker & Docker Compose
- npm

### Installation & Setup

1. **Start the Infrastructure**
   This will spin up PostgreSQL, Redis, MinIO, and Ollama in the background.
   ```bash
   docker-compose up -d
   ```

2. **Install Dependencies**
   Install the monorepo dependencies.
   ```bash
   npm install
   ```

3. **Run the Development Servers**
   This will start both the NestJS backend and the Next.js frontend concurrently using Turborepo.
   ```bash
   npm run dev
   ```

4. **Access the Application**
   Open your browser and navigate to [http://localhost:3000](http://localhost:3000) to start bootstrapping your projects!

## Workspace Architecture

This project is structured as a monorepo using Turborepo:
- `apps/frontend/` - The Next.js web application.
- `apps/backend/` - The NestJS API and background workers.
- `docker-compose.yml` - Infrastructure services.

## Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/your-username/project-bootstrapping-kit/issues) if you want to contribute.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

Distributed under the MIT License. See `LICENSE` for more information.
