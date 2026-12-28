#!/bin/bash
curl -s -m ${2:-50} --data-binary @- http://127.0.0.1:$1/
