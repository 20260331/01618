#!/bin/bash

# One-click start script for Shanghai Dashboard
# This script will remove existing containers and start fresh ones

echo "=========================================="
echo "  Shanghai Dashboard - One-Click Start"
echo "=========================================="

# Stop and remove existing container to avoid conflicts
echo "[1/3] Removing existing container..."
docker rm -f shanghai-dashboard-user 2>/dev/null || true

# Build and start containers
echo "[2/3] Building and starting containers..."
docker-compose up --build -d

# Check status
echo "[3/3] Checking container status..."
docker-compose ps

echo ""
echo "=========================================="
echo "  Startup Complete!"
echo "  Access: http://localhost:8081"
echo "=========================================="
