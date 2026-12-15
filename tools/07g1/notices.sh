#!/bin/sh
set -eu
zig=$(python -c 'import ziglang;print(ziglang.__path__[0])')
for file in LICENSE lib/libcxx/LICENSE.TXT lib/libcxxabi/LICENSE.TXT lib/libc/musl/COPYRIGHT lib/libc/wasi/LICENSE lib/libc/wasi/LICENSE-MIT lib/libc/wasi/LICENSE-APACHE lib/libc/wasi/LICENSE-APACHE-LLVM lib/libc/wasi/libc-bottom-half/cloudlibc/LICENSE lib/libc/wasi/libc-top-half/musl/COPYRIGHT; do
  printf '\nZig 0.15.2 / %s\n\n' "$file"
  cat "$zig/$file"
done >atlas/07g1/WASM-NOTICES.txt
