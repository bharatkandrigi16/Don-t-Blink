# Don't Blink v0.1
Run `cd public && python3 -m http.server 8080` then open http://localhost:8080. Precompiled WASM and JS included; no compiler required to play. Tap KEEP OPEN repeatedly, swat the prop, call only when both rival eyes close. Rematch generates a new seed. Four selectable stages. Replay links use URL fragments and SHA-256 integrity, not authentication or server verification.

To integrate without changing Chain APIs, copy the contents of public into your existing repository's public/games/blink/ and visit /games/blink/index.html. No /g/hash registration yet.

Rebuild on a machine with clang++ supporting wasm32, wasm-ld, Node and TypeScript (`bash build.sh`). Apple Clang may require a separate LLVM installation. Native test binary is generated locally. The core uses integer arithmetic at 60 Hz; native/WASM parity tests cover one seed across four stages, early call and exhaustion. The opponent is scripted with a cadence-based fakeout, not a trained model or symmetric multiplayer implementation. No browser/device tests, audio, server replay verification, forks or live multiplayer yet.
