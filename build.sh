#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
clang++ --target=wasm32 -std=c++20 -O2 -fno-builtin -nostdlib core/duel.cpp -Wl,--no-entry -Wl,--export=reset -Wl,--export=step -Wl,--export=get -o public/duel.wasm
clang++ -std=c++20 -O2 -DNATIVE_TEST core/duel.cpp -o tests/native
tsc --target ES2020 --module ES2022 --strict --outDir public core/main.ts
node tests/parity.mjs
