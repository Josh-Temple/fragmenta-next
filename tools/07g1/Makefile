CXXFLAGS = -std=c++17 -O3
WEB = ../../atlas/07g1
all: native web
native: city landscape
web: $(WEB)/city.wasm $(WEB)/landscape.wasm
$(WEB)/%.wasm: %.cpp
	python -m ziglang c++ -target wasm32-wasi $(CXXFLAGS) -s -fno-exceptions $< -o $@
.PHONY: all native web
