# Test AI Agent - Multiple Queries

Write-Host "🧪 Testing AI Agent..." -ForegroundColor Cyan

# Test 1: Tech events
Write-Host "`n✅ Test 1: Find tech events" -ForegroundColor Yellow
$body1 = @{
    sponsor_user_id = 5
    message = "Find tech events in Colombo"
    history = @()
} | ConvertTo-Json

$result1 = Invoke-RestMethod -Uri "http://localhost:8000/api/chat" -Method POST -ContentType "application/json" -Body $body1
Write-Host $result1.response -ForegroundColor Green

# Test 2: Semantic search
Write-Host "`n✅ Test 2: Semantic search for AI" -ForegroundColor Yellow
$body2 = @{
    sponsor_user_id = 5
    message = "Show me workshops about artificial intelligence"
    history = @()
} | ConvertTo-Json

$result2 = Invoke-RestMethod -Uri "http://localhost:8000/api/chat" -Method POST -ContentType "application/json" -Body $body2
Write-Host $result2.response -ForegroundColor Green

# Test 3: Budget search
Write-Host "`n✅ Test 3: Budget filter" -ForegroundColor Yellow
$body3 = @{
    sponsor_user_id = 5
    message = "What events need less than 50000?"
    history = @()
} | ConvertTo-Json

$result3 = Invoke-RestMethod -Uri "http://localhost:8000/api/chat" -Method POST -ContentType "application/json" -Body $body3
Write-Host $result3.response -ForegroundColor Green

Write-Host "`n🎉 All tests complete!" -ForegroundColor Cyan