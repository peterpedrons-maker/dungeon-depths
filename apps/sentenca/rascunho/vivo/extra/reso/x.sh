#!/bin/bash
# x.sh <comando...>: roda numa tela de mentira com gerenciador de janelas
openbox >/dev/null 2>&1 & o=$!; sleep 1; "$@"; r=$?; kill $o; exit $r
