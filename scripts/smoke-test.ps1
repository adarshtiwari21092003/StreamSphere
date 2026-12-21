$ErrorActionPreference = "Stop"

$checks = @(
    @{ Name = "API health"; Url = "http://localhost:4002/health" },
    @{ Name = "Database readiness"; Url = "http://localhost:4002/api/v1/health/ready" },
    @{ Name = "Analytics health"; Url = "http://localhost:8011/health" },
    @{ Name = "Frontend"; Url = "http://localhost:3006" }
)

$failed = @()

foreach ($check in $checks) {
    try {
        $response = Invoke-WebRequest -Uri $check.Url -UseBasicParsing -TimeoutSec 8
        if ($response.StatusCode -ne 200) {
            throw "Unexpected HTTP status"
        }
        Write-Host "[PASS] $($check.Name) - HTTP $($response.StatusCode)" -ForegroundColor Green
    }
    catch {
        $failed += $check.Name
        Write-Host "[FAIL] $($check.Name) - $($_.Exception.Message)" -ForegroundColor Red
    }
}

if ($failed.Count -gt 0) {
    Write-Host "Failed: $($failed -join ', ')" -ForegroundColor Red
    exit 1
}

Write-Host "ALL LOCAL SMOKE TESTS PASSED" -ForegroundColor Green
