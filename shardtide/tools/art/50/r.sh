#!/bin/bash
cd tools/art/50; timeout 175 python3 $1.py $2 2>&1 | grep -v '^Fra\|^Saved\|^$\|Time:\|^[0-9:. |]*\(render\|cycles\)\|INFO' | tail -${3:-40}
