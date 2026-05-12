# MedChain - Standalone Server Deployment Guide

This guide provides complete instructions for deploying MedChain on your own server without Manus hosting, including IPFS integration for decentralized health data storage.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [System Requirements](#system-requirements)
3. [Installation Steps](#installation-steps)
4. [IPFS Setup](#ipfs-setup)
5. [Environment Configuration](#environment-configuration)
6. [Running the Application](#running-the-application)
7. [Docker Deployment](#docker-deployment)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before starting, ensure you have:

- **Node.js** v18+ and npm/pnpm
- **Docker** and Docker Compose (optional but recommended)
- **Git** for cloning the repository
- **IPFS** daemon running locally or remotely
- **Ethereum RPC endpoint** (Infura, Alchemy, or local node)
- **Smart contract deployed** on your blockchain network
- **MetaMask** or compatible Web3 wallet

---

## System Requirements

### Minimum Requirements
- **CPU**: 2 cores
- **RAM**: 4GB
- **Storage**: 20GB
- **Bandwidth**: 10 Mbps

### Recommended Requirements
- **CPU**: 4+ cores
- **RAM**: 8GB+
- **Storage**: 50GB+
- **Bandwidth**: 25 Mbps+

---

## Installation Steps

### Step 1: Clone the Repository

```bash
git clone <your-repo-url> medchain
cd medchain
```

### Step 2: Install Dependencies

```bash
# Install all dependencies
pnpm install

# Or if using npm
npm install
```

### Step 3: Setup Environment Variables

Create `.env.local` in the project root:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your configuration:

```env
# Blockchain Configuration
VITE_CONTRACT_ADDRESS=0x...  # Your deployed HealthDataSharing contract address
VITE_CHAIN_ID=1              # Network chain ID (1=Ethereum, 137=Polygon, etc.)
VITE_RPC_URL=https://...     # Your Ethereum RPC endpoint

# IPFS Configuration
REACT_APP_IPFS_HOST=localhost
REACT_APP_IPFS_PORT=5001
REACT_APP_IPFS_PROTOCOL=http

# Server Configuration
PORT=3000
NODE_ENV=production

# Database (Optional for advanced features)
DATABASE_URL=mysql://user:password@localhost:3306/medchain

# OAuth (Optional - for Manus integration)
VITE_APP_ID=your_app_id
VITE_OAUTH_PORTAL_URL=https://your-oauth-url
```

---

## IPFS Setup

### Option 1: Local IPFS Node (Recommended for Development)

#### Install IPFS

```bash
# Using Go-IPFS
wget https://dist.ipfs.tech/go-ipfs/v0.20.0/go-ipfs_v0.20.0_linux-amd64.tar.gz
tar xvfz go-ipfs_v0.20.0_linux-amd64.tar.gz
cd go-ipfs
sudo bash install.sh

# Or using Docker
docker run -d --name ipfs_node \
  -p 4001:4001 \
  -p 4001:4001/udp \
  -p 127.0.0.1:8080:8080 \
  -p 127.0.0.1:5001:5001 \
  -v ipfs_staging:/export \
  -v ipfs_data:/data/ipfs \
  ipfs/go-ipfs:latest
```

#### Initialize IPFS

```bash
ipfs init
```

#### Start IPFS Daemon

```bash
ipfs daemon

# Or with Docker
docker start ipfs_node
```

#### Verify IPFS is Running

```bash
curl http://localhost:5001/api/v0/version
```

### Option 2: Remote IPFS Node (Infura or Pinata)

Update `.env.local`:

```env
REACT_APP_IPFS_HOST=ipfs.infura.io
REACT_APP_IPFS_PORT=5001
REACT_APP_IPFS_PROTOCOL=https
```

Or for Pinata:

```env
REACT_APP_IPFS_HOST=gateway.pinata.cloud
REACT_APP_IPFS_PORT=443
REACT_APP_IPFS_PROTOCOL=https
```

---

## Environment Configuration

### Smart Contract Address

Get your deployed contract address:

```bash
# From your contract deployment logs
echo "VITE_CONTRACT_ADDRESS=0x..." >> .env.local
```

### RPC Endpoint

Choose your blockchain provider:

**Ethereum Mainnet:**
```env
VITE_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY
VITE_CHAIN_ID=1
```

**Polygon:**
```env
VITE_RPC_URL=https://polygon-rpc.com
VITE_CHAIN_ID=137
```

**Sepolia Testnet:**
```env
VITE_RPC_URL=https://sepolia.infura.io/v3/YOUR_API_KEY
VITE_CHAIN_ID=11155111
```

### Database Setup (Optional)

For production with database features:

```bash
# Create database
mysql -u root -p -e "CREATE DATABASE medchain;"

# Update .env.local
DATABASE_URL=mysql://root:password@localhost:3306/medchain

# Run migrations
pnpm db:push
```

---

## Running the Application

### Development Mode

```bash
# Start development server with hot reload
pnpm dev

# Server will run on http://localhost:3000
```

### Production Build

```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

### With PM2 (Process Manager)

```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start "pnpm start" --name "medchain"

# Monitor
pm2 monit

# View logs
pm2 logs medchain

# Stop
pm2 stop medchain
```

---

## Docker Deployment

### Using Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  # IPFS Node
  ipfs:
    image: ipfs/go-ipfs:latest
    container_name: medchain-ipfs
    ports:
      - "4001:4001"
      - "4001:4001/udp"
      - "127.0.0.1:8080:8080"
      - "127.0.0.1:5001:5001"
    volumes:
      - ipfs_staging:/export
      - ipfs_data:/data/ipfs
    environment:
      - IPFS_PROFILE=server
    restart: unless-stopped

  # MedChain Application
  medchain:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: medchain-app
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - VITE_CONTRACT_ADDRESS=${VITE_CONTRACT_ADDRESS}
      - VITE_CHAIN_ID=${VITE_CHAIN_ID}
      - VITE_RPC_URL=${VITE_RPC_URL}
      - REACT_APP_IPFS_HOST=ipfs
      - REACT_APP_IPFS_PORT=5001
      - REACT_APP_IPFS_PROTOCOL=http
      - PORT=3000
    depends_on:
      - ipfs
    restart: unless-stopped
    networks:
      - medchain-network

  # MySQL Database (Optional)
  mysql:
    image: mysql:8.0
    container_name: medchain-db
    environment:
      - MYSQL_ROOT_PASSWORD=root_password
      - MYSQL_DATABASE=medchain
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
    restart: unless-stopped
    networks:
      - medchain-network

volumes:
  ipfs_staging:
  ipfs_data:
  mysql_data:

networks:
  medchain-network:
    driver: bridge
```

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build application
RUN pnpm build

# Expose port
EXPOSE 3000

# Start application
CMD ["pnpm", "start"]
```

### Deploy with Docker Compose

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

## Nginx Reverse Proxy Setup

Create `/etc/nginx/sites-available/medchain`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL certificates
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;

    # Proxy to MedChain application
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # IPFS API proxy (optional)
    location /ipfs-api/ {
        proxy_pass http://localhost:5001/api/v0/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/medchain /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## SSL Certificate Setup (Let's Encrypt)

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Generate certificate
sudo certbot certonly --nginx -d your-domain.com

# Auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

---

## Troubleshooting

### IPFS Connection Issues

```bash
# Check IPFS daemon status
curl http://localhost:5001/api/v0/version

# Restart IPFS
ipfs daemon --restart

# Check IPFS logs
ipfs log tail
```

### Application Won't Start

```bash
# Clear cache and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Check Node version
node --version  # Should be v18+

# Check port availability
lsof -i :3000
```

### Database Connection Issues

```bash
# Test MySQL connection
mysql -h localhost -u root -p medchain

# Check database URL format
# Should be: mysql://user:password@host:port/database
```

### Smart Contract Not Found

```bash
# Verify contract address
echo $VITE_CONTRACT_ADDRESS

# Check contract on blockchain explorer
# https://etherscan.io/address/0x...

# Verify contract ABI in client/src/HealthDataSharing.json
```

### IPFS File Upload Fails

```bash
# Check IPFS node is running
ps aux | grep ipfs

# Check IPFS storage
ipfs repo stat

# Clear IPFS cache if needed
ipfs repo gc
```

---

## Performance Optimization

### Enable Caching

Update `.env.local`:

```env
# Cache control headers
CACHE_CONTROL=public, max-age=3600
```

### Database Optimization

```bash
# Create indexes for faster queries
pnpm db:push
```

### IPFS Optimization

```bash
# Increase IPFS storage
ipfs config Datastore.StorageMax 100GB

# Enable IPFS caching
ipfs config Experimental.FilestoreEnabled true
```

---

## Monitoring and Maintenance

### Health Check Endpoint

```bash
# Add to your monitoring
curl http://localhost:3000/api/health
```

### Log Rotation

```bash
# Setup log rotation with logrotate
sudo nano /etc/logrotate.d/medchain
```

### Regular Backups

```bash
# Backup IPFS data
tar -czf ipfs-backup-$(date +%Y%m%d).tar.gz ~/.ipfs/

# Backup database
mysqldump -u root -p medchain > medchain-backup-$(date +%Y%m%d).sql
```

---

## Security Considerations

1. **Always use HTTPS** in production
2. **Keep Node.js and dependencies updated**
3. **Use environment variables** for sensitive data
4. **Enable firewall** and restrict port access
5. **Use strong database passwords**
6. **Regular security audits** of smart contract
7. **Monitor logs** for suspicious activity
8. **Use rate limiting** on API endpoints

---

## Support and Resources

- **Smart Contract Issues**: Check contract deployment and ABI
- **IPFS Issues**: Visit [IPFS Documentation](https://docs.ipfs.tech/)
- **Web3 Issues**: Check [Web3.js Documentation](https://web3js.readthedocs.io/)
- **Blockchain Issues**: Use blockchain explorer for contract verification

---

## Next Steps

1. Deploy the application following these steps
2. Configure your domain and SSL certificate
3. Set up monitoring and logging
4. Test all user roles and workflows
5. Deploy smart contract updates as needed
6. Monitor performance and optimize

---

**Last Updated**: March 2026
**Version**: 1.0.0
