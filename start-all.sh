#!/bin/bash
# Unified ClawReview Startup Script

echo "🚀 Starting ClawReview - Unified PR Reviewer"
echo "=============================================="
echo ""

# Terminal 1: Backend API (port 3000)
echo "📍 Starting Backend API on port 3000..."
gnome-terminal -- bash -c "cd '$PWD' && npm start" &
BACKEND_PID=$!
sleep 3

# Terminal 2: Dashboard (port 5173)  
echo "📍 Starting Dashboard on port 5173..."
gnome-terminal -- bash -c "cd '$PWD' && npm run dashboard" &
DASHBOARD_PID=$!
sleep 3

# Terminal 3: Landing Page (port 3001)
echo "📍 Landing Page already running on port 3001"
echo ""

echo "✅ All services started!"
echo ""
echo "📊 Access Points:"
echo "  • Unified Control Center: http://localhost:3000"
echo "  • Backend Health:         http://localhost:3000/health"
echo "  • Dashboard:              http://localhost:5173/dashboard/"
echo "  • Landing Page:           http://localhost:3001"
echo "  • Services Info:          http://localhost:3000/api/services"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

wait
