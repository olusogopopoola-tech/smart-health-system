# MedChain - Local Setup & Running Guide

## Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **pnpm** (v10 or higher) - Install with: `npm install -g pnpm`
- **Git** - [Download](https://git-scm.com/)
- **MetaMask** - Browser extension for wallet connection
- **A blockchain network** (local or testnet like Sepolia)

## Project Structure

```
healthcare-platform/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── pages/         # Page components (Home, Login, Dashboards)
│   │   ├── components/    # Reusable UI components
│   │   ├── contexts/      # React contexts (Web3Context)
│   │   ├── HealthDataSharing.json  # Smart contract ABI
│   │   └── App.tsx        # Main app routing
│   ├── public/            # Static assets
│   └── index.html         # HTML entry point
├── server/                # Express backend
│   ├── routers.ts         # tRPC procedures
│   ├── db.ts              # Database queries
│   └── _core/             # Core server infrastructure
├── drizzle/               # Database schema & migrations
├── package.json           # Dependencies
└── pnpm-lock.yaml         # Dependency lock file
```

## Step 1: Clone or Extract the Project

If you have the project files:

```bash
cd /path/to/healthcare-platform
```

Or clone from a repository:

```bash
git clone <repository-url>
cd healthcare-platform
```

## Step 2: Install Dependencies

Install all required npm packages using pnpm:

```bash
pnpm install
```

This will install:
- React 19 and related libraries
- Web3.js for blockchain interaction
- Express for the backend
- tRPC for type-safe API calls
- Tailwind CSS for styling
- And all other dependencies

**Expected output:**
```
✓ Packages in scope: healthcare-platform
✓ Lockfile is up-to-date
✓ 487 packages in workspace
✓ Packages installed
```

## Step 3: Set Up Environment Variables

Create a `.env.local` file in the project root with the following variables:

```bash
# Database Connection
DATABASE_URL="mysql://user:password@localhost:3306/healthcare_platform"

# JWT Secret for session management
JWT_SECRET="your-secret-key-here-min-32-chars"

# OAuth Configuration (Manus)
VITE_APP_ID="your-app-id"
OAUTH_SERVER_URL="https://api.manus.im"
VITE_OAUTH_PORTAL_URL="https://portal.manus.im"

# Smart Contract
VITE_CONTRACT_ADDRESS="0x7FcF892C8104c5d07c19f6F5529fEd7609d1250A"

# Owner Information
OWNER_OPEN_ID="your-owner-id"
OWNER_NAME="Your Name"

# API Keys (if using Manus APIs)
BUILT_IN_FORGE_API_KEY="your-api-key"
BUILT_IN_FORGE_API_URL="https://api.manus.im"
VITE_FRONTEND_FORGE_API_KEY="your-frontend-key"
VITE_FRONTEND_FORGE_API_URL="https://api.manus.im"
```

**Note:** For local development, you can use placeholder values for most variables.

## Step 4: Set Up the Database (Optional)

If you want to use the database features:

```bash
# Generate migrations
pnpm db:push
```

This will:
1. Generate database migrations from `drizzle/schema.ts`
2. Apply migrations to your MySQL/TiDB database
3. Create the `users` table and any other defined tables

## Step 5: Start the Development Server

Run the development server with hot module reloading:

```bash
pnpm dev
```

**Expected output:**
```
[2026-02-17T14:00:00.000Z] · [OAuth] Initialized with baseURL: https://api.manus.im
[2026-02-17T14:00:01.000Z] Server running on http://localhost:3000/
```

The application will be available at: **http://localhost:3000**

## Step 6: Connect MetaMask

1. Open the application in your browser: `http://localhost:3000`
2. Click **"Get Started"** button
3. Click **"Connect Wallet"** on the login page
4. MetaMask will prompt you to connect - approve the connection
5. Select your role (Patient, Doctor, Family Member, or Research Institute)
6. Complete the registration form
7. You'll be redirected to your role-specific dashboard

## Available Commands

### Development

```bash
# Start development server with hot reload
pnpm dev

# Check TypeScript types
pnpm check

# Format code with Prettier
pnpm format

# Run tests
pnpm test
```

### Database

```bash
# Push schema changes to database
pnpm db:push

# Generate migrations
pnpm db:generate

# Run migrations
pnpm db:migrate
```

### Production

```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

## Smart Contract Integration

### Contract Address
```
0x7FcF892C8104c5d07c19f6F5529fEd7609d1250A
```

### Key Contract Methods

The platform interacts with the HealthDataSharing smart contract using these methods:

**For Patients:**
- `registerAsPatient()` - Register as a patient
- `addFamilyMember(address)` - Add a family member
- `addHealthcareExpert(address)` - Add a healthcare expert
- `sendHealthData(string)` - Send health data to blockchain

**For Doctors:**
- `registerAsHealthcareExpert(name, specialization, yearsOfExperience)` - Register as a doctor
- `sendMessageToPatient(address, message)` - Send consultation message

**For Family Members:**
- `registerAsFamilyMember(name)` - Register as a family member

**For Research Institutes:**
- `registerAsResearchInstitute(name)` - Register as research institute
- `setConsentToRI(bool)` - Set data sharing consent

### Web3 Context

The `Web3Context` (in `client/src/contexts/Web3Context.tsx`) manages:
- Wallet connection and disconnection
- Contract instance initialization
- User role detection from the smart contract
- Account change listeners
- Error handling and notifications

## Troubleshooting

### "MetaMask is not installed"
- Install MetaMask browser extension from [metamask.io](https://metamask.io)
- Refresh the page after installation

### "Cannot connect to database"
- Verify `DATABASE_URL` in `.env.local` is correct
- Ensure your MySQL/TiDB server is running
- Check database credentials and permissions

### "Contract call failed"
- Verify the contract address is correct
- Ensure you're connected to the correct blockchain network
- Check that the contract ABI in `HealthDataSharing.json` matches your deployed contract

### "Port 3000 already in use"
- Kill the process using port 3000:
  ```bash
  # macOS/Linux
  lsof -ti:3000 | xargs kill -9
  
  # Windows
  netstat -ano | findstr :3000
  taskkill /PID <PID> /F
  ```
- Or use a different port:
  ```bash
  PORT=3001 pnpm dev
  ```

### "Hot reload not working"
- Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)
- Restart the development server: `pnpm dev`

## Project Architecture

### Frontend (React)
- **Framework:** React 19 with TypeScript
- **Styling:** Tailwind CSS 4
- **State Management:** React Context (Web3Context)
- **Routing:** Wouter (lightweight router)
- **UI Components:** shadcn/ui components
- **Web3:** Web3.js for blockchain interaction

### Backend (Express + tRPC)
- **Framework:** Express 4
- **API:** tRPC 11 (type-safe RPC)
- **Database:** Drizzle ORM with MySQL/TiDB
- **Authentication:** OAuth (Manus) + Session cookies

### Smart Contract Integration
- **ABI:** HealthDataSharing.json
- **Interaction:** Web3.js contract instance
- **Role Detection:** On-chain role verification

## Development Workflow

1. **Make changes** to React components in `client/src/`
2. **Hot reload** automatically refreshes the browser
3. **Check types** with `pnpm check`
4. **Test** with `pnpm test`
5. **Format code** with `pnpm format`
6. **Commit** changes to git

## Next Steps

After getting the project running locally:

1. **Customize the contract address** in `Web3Context.tsx` if using a different deployment
2. **Add your blockchain network** to MetaMask (if using a testnet)
3. **Deploy the smart contract** if you haven't already
4. **Configure environment variables** for your specific setup
5. **Implement additional features** as needed

## Support & Resources

- **Web3.js Documentation:** https://web3js.readthedocs.io/
- **React Documentation:** https://react.dev/
- **Tailwind CSS:** https://tailwindcss.com/
- **MetaMask Developer Docs:** https://docs.metamask.io/

## License

This project is provided as-is for development and educational purposes.
