# MedChain - Local Development Quick Start

This guide addresses the specific setup issues and errors you encountered when running the project locally.

## The Errors You Saw

Your logs showed several issues that are now fixed:

1. **`OAUTH_SERVER_URL is not configured`** - OAuth environment variable missing
2. **`%VITE_ANALYTICS_ENDPOINT% is not defined`** - Analytics variables not set
3. **`Malformed URI sequence in request URL`** - Analytics script trying to load with placeholder values
4. **`DATABASE_URL is required`** - Database configuration missing (optional for local dev)

All of these are now handled properly with the fixes below.

## Quick Setup (3 Steps)

### Step 1: Create `.env.local` File

Copy the example environment file and customize it:

```bash
cp .env.local.example .env.local
```

Then edit `.env.local` and set these minimum values:

```bash
# Required for local development
OAUTH_SERVER_URL="https://api.manus.im"
VITE_APP_ID="local-dev-app-id"
JWT_SECRET="your-secret-key-here-min-32-chars"
OWNER_OPEN_ID="your-owner-id"
OWNER_NAME="Your Name"

# Optional - leave empty for local development
DATABASE_URL=""
VITE_ANALYTICS_ENDPOINT=""
VITE_ANALYTICS_WEBSITE_ID=""
```

### Step 2: Install Dependencies

```bash
pnpm install
```

If you get network errors (ECONNRESET), wait a moment and try again:

```bash
pnpm install
```

### Step 3: Start Development Server

```bash
pnpm dev
```

The server will start on `http://localhost:3000`

**Expected output (no more errors):**
```
[OAuth] Initialized with baseURL: https://api.manus.im
Server running on http://localhost:3000/
```

## What Changed to Fix the Errors

### 1. Analytics Script Fix

The analytics script in `client/index.html` now gracefully handles missing environment variables. It only loads the analytics script if the variables are properly configured, preventing the "Malformed URI sequence" errors.

**Before:**
```html
<script defer src="%VITE_ANALYTICS_ENDPOINT%/umami" data-website-id="%VITE_ANALYTICS_WEBSITE_ID%"></script>
```

**After:**
```html
<script>
  if (typeof window !== 'undefined' && '%VITE_ANALYTICS_ENDPOINT%' && '%VITE_ANALYTICS_ENDPOINT%'.charAt(0) !== '%') {
    const script = document.createElement('script');
    script.defer = true;
    script.src = '%VITE_ANALYTICS_ENDPOINT%/umami';
    script.setAttribute('data-website-id', '%VITE_ANALYTICS_WEBSITE_ID%');
    document.body.appendChild(script);
  }
</script>
```

### 2. Environment Variables

The `.env.local.example` file provides all required and optional variables with clear documentation. The OAuth error is fixed by setting `OAUTH_SERVER_URL`.

### 3. Optional Database

Database is now truly optional for local development. Leave `DATABASE_URL` empty if you don't need database features.

## Common Issues & Solutions

### Issue: "pnpm: command not found"

Install pnpm globally:
```bash
npm install -g pnpm
```

### Issue: "Port 3000 already in use"

Kill the process using port 3000:

**macOS/Linux:**
```bash
lsof -ti:3000 | xargs kill -9
```

**Windows:**
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

Or use a different port:
```bash
PORT=3001 pnpm dev
```

### Issue: "Cannot find module 'web3'"

Make sure you ran `pnpm install` completely:
```bash
pnpm install
pnpm dev
```

### Issue: Still seeing analytics errors

Make sure your `.env.local` has these lines:
```bash
VITE_ANALYTICS_ENDPOINT=""
VITE_ANALYTICS_WEBSITE_ID=""
```

The empty values are correct - they tell the app not to load analytics.

### Issue: "DATABASE_URL is required to run drizzle commands"

This only happens if you run `pnpm db:push`. For local development without a database, skip this command. The database is optional.

If you want to use the database:
1. Set up a local MySQL server or use a cloud database
2. Set `DATABASE_URL` in `.env.local`
3. Run `pnpm db:push`

## Testing the Setup

After running `pnpm dev`, open `http://localhost:3000` in your browser:

1. You should see the MedChain home page
2. Click "Get Started"
3. Click "Connect Wallet"
4. MetaMask should prompt you to connect
5. After connecting, you'll be redirected to role selection

If you see the home page without errors, your setup is working!

## Development Workflow

After the initial setup, just use:

```bash
# Start development server
pnpm dev

# In another terminal, check types
pnpm check

# Format code
pnpm format

# Run tests
pnpm test
```

The development server has hot module reloading, so changes to your code will automatically refresh in the browser.

## Environment Variables Reference

| Variable | Required | Purpose | Example |
|----------|----------|---------|---------|
| `OAUTH_SERVER_URL` | Yes | OAuth server endpoint | `https://api.manus.im` |
| `VITE_APP_ID` | Yes | Application ID | `local-dev-app-id` |
| `JWT_SECRET` | Yes | Session signing secret | `random-32-char-string` |
| `OWNER_OPEN_ID` | Yes | Owner identifier | `your-owner-id` |
| `OWNER_NAME` | Yes | Owner name | `Your Name` |
| `DATABASE_URL` | No | Database connection | `mysql://user:pass@host/db` |
| `VITE_ANALYTICS_ENDPOINT` | No | Analytics endpoint | Leave empty for local dev |
| `VITE_ANALYTICS_WEBSITE_ID` | No | Analytics website ID | Leave empty for local dev |
| `VITE_CONTRACT_ADDRESS` | No | Smart contract address | `0x7FcF892C8104c5d07c19f6F5529fEd7609d1250A` |

## Next Steps

1. **Connect your wallet** - Install MetaMask and connect to your blockchain network
2. **Register a role** - Choose Patient, Doctor, Family Member, or Research Institute
3. **Explore dashboards** - Each role has a specialized dashboard
4. **Test features** - Try adding family members, sending health data, etc.

## Support

If you encounter issues:

1. Check that `.env.local` exists and has the required variables
2. Verify `pnpm install` completed without errors
3. Check the console output for specific error messages
4. Make sure you're using Node.js v18 or higher: `node --version`
5. Try clearing node_modules and reinstalling: `rm -rf node_modules && pnpm install`

## Project Structure

```
healthcare-platform/
├── client/              # React frontend
│   ├── src/
│   │   ├── pages/      # Page components
│   │   ├── components/ # UI components
│   │   └── contexts/   # React contexts (Web3Context)
│   └── index.html      # HTML entry point (analytics fix here)
├── server/             # Express backend
│   ├── routers.ts      # API routes
│   └── _core/          # Core server logic
├── drizzle/            # Database schema
├── .env.local.example  # Environment template (copy to .env.local)
├── SETUP_GUIDE.md      # Comprehensive setup guide
└── LOCAL_DEVELOPMENT.md # This file
```

Happy developing! 🚀
