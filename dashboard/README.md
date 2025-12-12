# Vault Config Dashboard

A modern, secure, and user-friendly interface for managing Vault configurations. This dashboard allows operations teams to easily view, edit, and bulk-update configuration properties stored in Vault (simulated via file system).

## Features

-   **Dynamic File Explorer**: Automatically visualizes the Vault directory structure (`pipelines/shield`, `pipelines/Asgard`, etc.) without hardcoding.
-   **Configuration Editor**:
    -   View and Edit Key-Value pairs.
    -   Add descriptions/metadata to configurations.
    -   **Diff View**: See "Before" and "After" values before saving changes.
-   **Bulk Update Tools**:
    -   Target specific configuration files.
    -   Find and replace IDs (e.g., Facility IDs) across comma-separated values.
    -   **Preview Mode**: See exactly what will change before applying edits.
-   **Secure Authentication**:
    -   Powered by NextAuth.js.
    -   Supports Credentials (admin/12345) and Google OAuth.
-   **Modern UI**:
    -   Built with Tailwind CSS (v3).
    -   Full-screen responsive layout.
    -   "Hover-Expand" sidebar for maximum workspace efficiency.

## Getting Started

### Prerequisites

-   Node.js 18+
-   npm

### Installation

1.  Navigate to the project directory:
    ```bash
    cd dashboard
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

### Running Locally

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

-   **Username**: `admin`
-   **Password**: `12345`

## Project Structure

-   `src/app`: Next.js App Router pages.
-   `src/lib`: Core logic (`config-service.ts`) for file I/O and parsing.
-   `src/components`: Reusable UI components.
-   `../vault`: Simulated Vault storage (reads `.properties` files here).
-   `../metadata`: Stores descriptions for config keys.

## Tech Stack

-   **Framework**: Next.js 16 (App Router)
-   **Styling**: Tailwind CSS v3
-   **Auth**: NextAuth.js
-   **Icons**: Lucide React
