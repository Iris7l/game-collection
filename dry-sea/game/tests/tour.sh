#!/usr/bin/env bash
# tests/tour.sh 地点,偏x,偏z,转角,远近,几点 …  到各处拍照
cd "$(dirname "$0")/.."; S=${S:-/tmp/claude-0/s/054929613457/scratchpad}/p; mkdir -p $S; export MESA_SHADER_CACHE_DIR=${MESA_SHADER_CACHE_DIR:-/tmp/claude-0/s/054929613457/scratchpad/mesa2}
printf '[gd_scene load_steps=2 format=3]\n[ext_resource type="Script" path="res://tests/tour.gd" id="1"]\n[node name="T" type="Node"]\nscript=ExtResource("1")\n' > tests/tour.tscn
timeout ${T:-110} xvfb-run -a godot --path . --audio-driver Dummy --windowed --resolution ${R:-1120x630} res://tests/tour.tscn -- $S "$@" 2>&1 | grep -aE '图|SCRIPT ERROR|Parse|SHADER|gd:[0-9]' -A1 | grep -avE "border_size|\[[01]\] |^--|material_|ALSA|^$|Godot Engine|Vulkan|leaked|still in use|GDScript back|Leaked|PagedAll|ShaderRD|never freed|Dependency" | head -${N:-20}
