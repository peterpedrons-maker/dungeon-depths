#!/bin/bash
export LD_LIBRARY_PATH=/tmp/claude-0/s/744101831698/scratchpad/cap7som/nwa/$(cd /tmp/claude-0/s/744101831698/scratchpad/cap7som/nwa; dirname $(find lib -name 'libpipewire-0.3.so.0' | head -1))
exec nice "$@"
