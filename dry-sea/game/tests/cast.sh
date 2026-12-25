#!/usr/bin/env bash
# tests/cast.sh 组名...：各出一张角色检视图
cd "$(dirname "$0")/.."; S=/tmp/claude-0/s/054929613457/scratchpad/c; mkdir -p $S; printf '[gd_scene load_steps=2 format=3]\n[ext_resource type="Script" path="res://tests/%s.gd" id="1"]\n[node name="T" type="Node3D"]\nscript=ExtResource("1")\n' ${K:-cast} > tests/${K:-cast}.tscn
for g in "$@"; do timeout 90 xvfb-run -a godot --path . --audio-driver Dummy --resolution ${R:-1600x640} res://tests/${K:-cast}.tscn -- $S/$g.jpg $g 2>&1 | grep -E 'SCRIPT|SHADER|gd:|error' | head -8 & done; wait
