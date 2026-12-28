#!/bin/bash
curl -s --noproxy '*' -m ${T:-100} --data-binary @- http://127.0.0.1:5377/
