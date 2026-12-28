#!/bin/bash
# r.sh < codigo
curl -s --noproxy '*' -m 110 --data-binary @- http://127.0.0.1:5377/
