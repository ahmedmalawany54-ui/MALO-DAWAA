# Compile and run every C++ test (run from the project folder)
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force build\tests | Out-Null

$passed = 0
$failed = 0
foreach ($file in Get-ChildItem tests\test_*.cpp) {
    $exe = "build\tests\$($file.BaseName).exe"
    g++ -std=c++17 $file.FullName -o $exe
    if ($LASTEXITCODE -ne 0) {
        Write-Host "$($file.BaseName): COMPILE FAILED" -ForegroundColor Red
        $failed++
        continue
    }
    & ".\$exe"
    if ($LASTEXITCODE -eq 0) { $passed++ }
    else {
        Write-Host "$($file.BaseName): FAILED" -ForegroundColor Red
        $failed++
    }
}
Write-Host "Passed: $passed  Failed: $failed"
