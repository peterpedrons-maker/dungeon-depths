#!/bin/bash
# q.sh [porta] < codigo
curl -s -m ${2:-100} --data-binary @- http://127.0.0.1:${1:-5900}/
