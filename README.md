# Malo Dwaa (ملو دواء)

An Egyptian drug interaction checker built on custom data structures (C++17 compiled to WebAssembly).

Data Structures course project, Innovation University, Faculty of Computers and Information Technology, 2026/2027.

| Student | Ahmed Mohamed Mostafa |
|---|---|
| University ID | 25030340 |
| Group | G9 |
| TA | Fady Salama |

> Educational project, not medical advice. Always consult a pharmacist or a doctor.

## What it does

The user types one or more medicine names in Arabic, English or Franco-Arabic (for example بنادول, `panadol`, `bnadol`), even with spelling mistakes. The site maps each name to its active ingredient, then shows:

- an information card for one medicine;
- the known interactions between several medicines, ranked from most to least severe;
- risky groups of 3 or more medicines where every pair interacts;
- an interactive interaction graph.

If a pair is not in the dataset the site says "no interaction found in this dataset" and never "safe".

## Data structures (written from scratch)

| Structure | File | Used for | Complexity |
|---|---|---|---|
| Hash Map (chaining, FNV-1a, rehash at load 0.75) | `src/HashMap.hpp` | brand name to ingredient, name to drug id | O(1) average |
| Trie (UTF-8 bytes) | `src/Trie.hpp` | live autocomplete | O(L) to reach a prefix |
| BK-Tree + Levenshtein (dynamic programming) | `src/BKTree.hpp` | typo-tolerant name matching | O(n·m) per distance |
| Graph (adjacency list, weight = severity) | `src/Graph.hpp` | medicines and their interactions | O(deg) pair lookup |
| Max-Heap | `src/MaxHeap.hpp` | ranking warnings by severity | O(log n) |
| DFS with backtracking | `src/RiskGroups.hpp` | risky groups of 3+ medicines | exponential worst case, input limited to 15 |

`std::string`, `std::vector` and standard sorting are used as helpers.

Other modules: `Normalizer.hpp` (Arabic normalization and Franco-Arabic conversion), `Json.hpp` (JSON parser written from scratch), `DrugDatabase.hpp` (loads the dataset and builds the structures), `Engine.hpp` (name matching and interaction check), `Api.hpp` and `wasm_main.cpp` (JSON API and the WebAssembly bridge).

## Project structure

```
src/               C++17 source (data structures, engine, API, WebAssembly bridge)
tests/             C++ unit tests
data/              drugs.json, drug_info.json, drugs.starter.json
web/               website source (HTML, CSS, JavaScript + compiled WebAssembly)
docs/              copy of web/ served by GitHub Pages
build.ps1          compiles the C++ to WebAssembly and copies the files into web/
run_tests.ps1      compiles and runs all unit tests
import_catalog.py  merges a public medicine list into data/
```

## How to run

1. Online: https://ahmedmalawany54-ui.github.io/MALO-DWAA/
2. Locally (the compiled files are already in `docs/`):

```
cd docs
python -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from the disk does not work, because the browser blocks loading the WebAssembly file.

3. Rebuild the WebAssembly (needs Emscripten):

```
C:\emsdk\emsdk_env.ps1
.\build.ps1
```

4. Run the unit tests on Windows (needs g++ with C++17, run from the source code folder):

```
.\run_tests.ps1
```

Each test prints `... all tests passed`, and the script ends with a passed/failed count.

## Data and limitations

- Medicine names, ingredients and manufacturers come from public lists: eg-drugs by Mahmoud Mohamed (CC BY 4.0, https://github.com/mahmoudfalous/eg-drugs).
- The interactions are a small starter set (13) marked "not yet verified". They must be verified by a pharmacist or an official source before any real use.
