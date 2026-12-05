# LearnLoop — Coding Compiler

## Overview

The LearnLoop Coding Compiler is a LeetCode-inspired
programming environment supporting Java, C++ and Python
through local Docker containers.

No paid API, API key or external code execution service
is required for local development.

## Features

- Monaco Editor with syntax highlighting.
- Line numbers and basic code editing assistance.
- Java, C++ and Python support.
- Custom standard input.
- Standard output and error handling.
- Automatic local code saving and recovery.
- Separate code and input storage for each language.
- Draggable and resizable panels.
- Reset source code.
- Copy source code.
- Download source code.
- Clear custom input.
- Clear execution output.
- Fullscreen mode.
- Ctrl + Enter execution shortcut.
- Local offline execution.
- Lazy-loaded compiler route.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, CSS |
| Code Editor | Monaco Editor |
| Backend | Node.js, Express.js |
| Execution Engine | Docker |
| Java | OpenJDK 21 |
| C++ | GCC 14, C++17 |
| Python | Python 3.12 |
| Storage | Browser localStorage |

## Prerequisites

- Docker Desktop
- WSL 2 for Windows
- Node.js 24 recommended
- npm
- Git
- VS Code

The compiler backend runs directly on the host operating
system rather than inside the original LearnLoop backend
container.

Windows is the verified development environment for this
feature.

## Development Setup

Run all commands from the LearnLoop root directory.

### Step 1: Download compiler images

```sh
docker pull eclipse-temurin:21-jdk
docker pull gcc:14
docker pull python:3.12-slim
```

These images are downloaded initially and reused for
subsequent program executions.

### Step 2: Start the frontend

Ensure server/.env exists for Docker Compose
configuration.

Obtain valid environment configuration from the team
if running the full application.

Do not commit credentials.

```sh
docker compose up --build --no-deps client
```

Keep this terminal running.

If an existing frontend container's node_modules volume
does not contain the new compiler dependencies, run:

```sh
docker compose exec client npm ci
docker compose restart client
```

### Step 3: Install backend dependencies

Open another terminal in the LearnLoop root directory.

For Windows PowerShell:

```powershell
npm.cmd ci --prefix server
```

For Linux or macOS:

```sh
npm ci --prefix server
```

Linux and macOS development environments have not yet
been verified.

### Step 4: Start the compiler backend

```sh
node server/compiler-dev.js
```

Keep this terminal running.

The compiler backend communicates with the local Docker
Engine to compile and execute programs.

MongoDB is not required for compiler-only development.

### Step 5: Open the compiler

Open the following address in your browser:

http://localhost:5173/compiler

Alternatively, navigate to:

LearnLoop Homepage → Learn → Coding Compiler

The compiler opens in a separate browser tab.

## Service Ports

| Service | Address |
|---|---|
| React frontend | http://localhost:5173 |
| Original LearnLoop backend | http://localhost:5000 |
| Compiler backend | http://127.0.0.1:5001 |

The compiler backend uses port 5001 to avoid conflicts
with the original LearnLoop backend on port 5000.

The compiler backend binds to the local loopback
interface.

Both backend services can use their respective ports
without a port conflict.

The original LearnLoop backend still requires valid
MongoDB and authentication configuration.

Full simultaneous integration must be verified by
the team.

## Compiler API

Base URL:

http://127.0.0.1:5001

### API Endpoints

| Method | Endpoint |
|---|---|
| GET | /health |
| GET | /api/compiler/languages |
| POST | /api/compiler/run |

### Supported Language Identifiers

- java
- cpp
- python

### Example Execution Request

Endpoint:

POST /api/compiler/run

Request body:

```json
{
    "language": "python",
    "code": "print(10 + 20)",
    "input": ""
}
```

Expected program output:

```text
30
```

## Execution Architecture

The React frontend and Monaco Editor send a snapshot
of the source code and custom input to the Express
compiler API.

The controller validates the request.

The Docker execution service creates a restricted
temporary container for the selected programming
language.

The execution service compiles or interprets the program
and captures its standard output and errors.

The execution result is returned to the frontend.

The execution service attempts to remove the temporary
container after execution.

## Execution Restrictions

| Resource | Limit |
|---|---|
| Memory | 512 MiB |
| CPU | 1 core |
| Processes | 64 |
| Program execution | 5 seconds |
| Compilation | 15 seconds |
| Combined captured output | 64 KiB |
| Source code | 50,000 characters |
| Custom input | 10,000 characters |
| Concurrent executions | 1 |

Execution containers use:

- Disabled networking.
- Restricted privileges.
- Non-root execution.
- Read-only root filesystem.
- No mounted host project directories.
- Temporary writable areas.
- CPU and memory limits.
- Execution time limits.
- Output size restrictions.

These restrictions do not make ordinary Docker a
sufficient security boundary for hostile public
submissions.

## Automatic Code Saving

The compiler automatically saves source code and custom
input to browser localStorage after every edit.

Each programming language maintains its own independent
source code and input.

Saved code can be recovered after:

- Refreshing the browser page.
- Closing and reopening the compiler.
- Losing internet connectivity.
- Restarting the browser.

Saved drafts are associated with the same browser
profile and website origin.

Clearing browser storage or editing the same language
draft in multiple browser tabs may cause data loss.

Cloud synchronization is not implemented.

## Keyboard Shortcuts

| Shortcut | Functionality |
|---|---|
| Ctrl + Enter | Run program |
| Ctrl + Z | Undo |
| Ctrl + Y | Redo |
| Ctrl + F | Find |
| Ctrl + H | Find and replace |
| Ctrl + A | Select all |
| Ctrl + C | Copy |
| Ctrl + V | Paste |
| Ctrl + Space | Basic code suggestions |
| Ctrl + / | Toggle line comment |
| Ctrl + Mouse Wheel | Change editor font size |
| Esc | Exit fullscreen |

Most editing shortcuts are provided by Monaco Editor
and require the editor to be focused.

## Troubleshooting

### Compiler Connection Error

Make sure:

- Docker Desktop is running.
- The frontend is running on port 5173.
- The compiler backend is running on port 5001.

Verify the compiler backend using:

http://127.0.0.1:5001/health

### Port 5001 Already in Use

Identify and stop the conflicting local service before
starting the compiler backend.

### Docker Execution Failure

Verify that Docker Engine is running.

Check whether the required language images are installed:

```sh
docker images
```

Required images:

- eclipse-temurin:21-jdk
- gcc:14
- python:3.12-slim

### Python Input Error

Ensure the custom input matches the number and format
of input lines expected by the Python program.

### Verify Container Cleanup

```sh
docker ps -a --filter "name=learnloop-runner-"
```

No execution containers should normally remain after
all programs have finished.

## Current Limitations

- Intended for trusted local development and capstone
  demonstrations only.
- Public deployment requires stronger isolation,
  authentication, rate limits and a security review.
- The compiler backend runs as a separate host process.
- The compiler backend does not currently integrate
  with the original authentication and database backend.
- Actual execution time and peak memory statistics
  are not implemented.
- Cross-device draft synchronization is not implemented.
- Browser storage is not permanent.
- Offline execution requires the local frontend,
  backend, Docker Engine and runtime images to remain
  available.

Do not expose the compiler backend publicly in its
current form.

## Cost

No paid code execution API, API key or subscription
is required.

No external code execution service is required.

## Contribution Guidelines

Work on your assigned personal Git branch.

Submit changes to the main branch using a reviewed
Pull Request.

Never commit:

- .env files
- Passwords
- API keys
- Credentials
- node_modules
- Generated build files