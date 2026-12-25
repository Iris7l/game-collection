#!/usr/bin/env bash
# tests/shot.sh 输出目录 时刻 镜头...
cd "$(dirname "$0")/.."; printf '[gd_scene load_steps=2 format=3]\n[ext_resource type="Script" path="res://tests/shot.gd" id="1"]\n[node name="T" type="Node3D"]\nscript=ExtResource("1")\n' > tests/shot.tscn; mkdir -p "$1"
timeout ${T:-110} xvfb-run -a godot --path . --audio-driver Dummy --resolution ${R:-1280x720} res://tests/shot.tscn -- "$@" 2>&1 | grep -vE 'ALSA|^$|Godot Engine|Vulkan'
