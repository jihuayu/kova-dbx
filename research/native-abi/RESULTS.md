# DBX-49 — POSIX native ABI reference receipt
Date: 2026-12-14. Linux x86_64, GCC 14.2.0. Tested Git blob: 602189c4d4ad686002ada07e66a3b33cbd7bb545.
Reproduce from repository root:
```sh
src="$PWD/research/native-abi/native_abi.c"
tmp="$(mktemp -d)"
cc -Wall -Wextra -Werror -fPIC -shared -DPLUGIN "$src" -o "$tmp/good.so"
cc -Wall -Wextra -Werror -fPIC -shared -DPLUGIN -DBAD_MAJOR=2 "$src" -o "$tmp/bad-major.so"
cc -Wall -Wextra -Werror -fPIC -shared -DPLUGIN -DBAD_SIZE=8 "$src" -o "$tmp/bad-size.so"
cc -Wall -Wextra -Werror -fPIC -shared -DPLUGIN -DNO_ENTRY "$src" -o "$tmp/missing.so"
cc -Wall -Wextra -Werror "$src" -ldl -o "$tmp/host"
"$tmp/host" "$tmp/good.so" "$tmp/bad-major.so" "$tmp/bad-size.so" "$tmp/missing.so"
```
All five compilation commands and host run exited 0.
```
PASS dlopen/dlsym/call/destroy/dlclose, bad major/size/symbol, held lease, disable, stale generation
```
Actual shared objects loaded and unloaded; the held-lease case intentionally does not call dlclose until release. The reference assumes well-formed trusted C pointers, synchronous calls, a single owner loop and plugin-owned allocation/destruction. No claim of isolation from malicious native code.
Decision: partial reference evidence. Not run: Kova FFI, multithreaded drain/join/late callbacks, allocator and exception stress, Windows/macOS, crash isolation, ABI layout stability across versions. Not a published ABI.
