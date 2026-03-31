# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup        # First-time setup: install deps + Prisma generate + migrate
npm run dev          # Start dev server with Turbopack (port 3000)
npm run build        # Production build
npm run lint         # ESLint
npm run test         # Run tests with Vitest
npm run db:reset     # Reset database
```

To run a single test file:
```bash
npx vitest run src/components/chat/__tests__/ChatInterface.test.tsx
```

## Environment

- `ANTHROPIC_API_KEY` — optional; if missing, the app uses a `MockLanguageModel` that generates static component examples
- `JWT_SECRET` — defaults to a dev value; required for production
- Database: SQLite at `prisma/dev.db` (Prisma ORM, client generated to `src/generated/prisma`)

## Architecture

UIGen is a Next.js 15 (App Router) application that lets users generate React components via conversational AI (Claude). The core flow:

1. User sends a message in `ChatInterface`
2. `useChat()` (Vercel AI SDK) streams to `/api/chat`
3. The server calls `streamText()` with two tools: `str_replace_editor` and `file_manager`
4. Claude calls these tools to create/edit files in a **virtual file system** (no disk writes)
5. Tool results flow back through `FileSystemContext` to update the editor and preview

### Key modules

**Virtual File System** (`src/lib/file-system.ts`)  
In-memory Map-based FS. All file operations are serialized to JSON and persisted in the database per project. Never writes to disk.

**AI Tools** (`src/lib/tools/`)  
- `str-replace.ts` — `str_replace_editor` tool: create, view, str_replace, insert commands
- `file-manager.ts` — `file_manager` tool: rename, delete

**Provider** (`src/lib/provider.ts`)  
Factory that returns a real `claude-haiku-4-5` model if `ANTHROPIC_API_KEY` is set, otherwise a `MockLanguageModel`.

**Chat Endpoint** (`src/app/api/chat/route.ts`)  
Receives messages + serialized FS state, adds a system prompt, streams tool calls back. Max 40 steps (real) / 4 (mock). Saves project to DB if user is authenticated.

**JSX Transformation** (`src/lib/transform/jsx-transformer.ts`)  
Client-side Babel transform converts JSX to browser-runnable JS. `PreviewFrame` wraps the output in a sandboxed iframe with a dynamically generated ES module import map (React from esm.sh CDN).

**Contexts** (`src/lib/contexts/`)  
- `file-system-context.tsx` — holds `VirtualFileSystem` instance and selected file; consumed by editor, preview, and chat
- `chat-context.tsx` — wraps Vercel AI SDK's `useChat`, passes FS state to the endpoint

**Authentication** (`src/lib/auth.ts`, `src/actions/index.ts`)  
JWT sessions via `jose`, stored in HTTP-only cookies (7-day TTL). Server actions for signUp/signIn/signOut. Anonymous users can generate components but cannot save projects.

**Layout** (`src/app/main-content.tsx`)  
Three-panel resizable layout (react-resizable-panels): Chat | Preview/Code Editor | File Tree.

### Path alias

`@/*` → `src/*` — use this for all internal imports.

### Testing

Tests live in `__tests__/` directories alongside the source they test. Uses Vitest + React Testing Library with jsdom environment.
