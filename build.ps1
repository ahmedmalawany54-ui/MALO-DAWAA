# Build the WebAssembly module and copy everything the website needs into web/
New-Item -ItemType Directory -Force build, web | Out-Null

em++ src/wasm_main.cpp -std=c++17 -O2 -sMODULARIZE=1 -sEXPORT_NAME=createPharmaModule -sALLOW_MEMORY_GROWTH=1 -sSTACK_SIZE=16777216 -sINITIAL_MEMORY=67108864 "-sEXPORTED_RUNTIME_METHODS=['ccall','cwrap','UTF8ToString']" -o build/pharmagraph.js
if ($LASTEXITCODE -ne 0) { Write-Host "Build FAILED" -ForegroundColor Red; exit 1 }

Copy-Item build/pharmagraph.js, build/pharmagraph.wasm, data/drugs.json, data/drug_info.json web/ -Force
Write-Host "Done: web/ is ready" -ForegroundColor Green