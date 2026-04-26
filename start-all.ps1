# Unified ClawReview Startup Script for Windows
# Starts all three services: Backend, Dashboard, and Landing Page

Write-Host "🚀 Starting ClawReview - Unified PR Reviewer" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "📍 Starting Backend API on port 3000..." -ForegroundColor Yellow
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm start"
Start-Sleep -Seconds 3

Write-Host "📍 Starting Dashboard on port 5173..." -ForegroundColor Yellow
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm run dashboard"
Start-Sleep -Seconds 3

Write-Host "📍 Landing Page already running on port 3001" -ForegroundColor Yellow
Write-Host ""

Write-Host "✅ All services started!" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Access Points:" -ForegroundColor Cyan
Write-Host "  • Unified Control Center: http://localhost:3000" -ForegroundColor White
Write-Host "  • Backend Health:         http://localhost:3000/health" -ForegroundColor White
Write-Host "  • Dashboard:              http://localhost:5173/dashboard/" -ForegroundColor White
Write-Host "  • Landing Page:           http://localhost:3001" -ForegroundColor White
Write-Host "  • Services Info:          http://localhost:3000/api/services" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C in any terminal to stop services" -ForegroundColor Yellow
