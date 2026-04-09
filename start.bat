@echo off
chcp 65001 >nul 2>&1

echo ==========================================
echo   Shanghai Dashboard - One-Click Start
echo ==========================================

REM Stop and remove existing container to avoid conflicts
echo [1/3] Removing existing container...
docker rm -f shanghai-dashboard-user 2>nul

REM Build and start containers
echo [2/3] Building and starting containers...
docker-compose up --build -d

REM Check status
echo [3/3] Checking container status...
docker-compose ps

echo.
echo ==========================================
echo   Startup Complete!
echo   Access: http://localhost:8081
echo ==========================================

pause
