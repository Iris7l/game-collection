#!/usr/bin/env bash
# tests/play.sh 剧本...  并行按剧本玩，截图到 $S/p
cd "$(dirname "$0")/.."; S=${S:-/tmp/claude-0/s/054929613457/scratchpad}/p; mkdir -p $S
printf '[gd_scene load_steps=2 format=3]\n[ext_resource type="Script" path="res://tests/play.gd" id="1"]\n[node name="T" type="Node"]\nscript=ExtResource("1")\n' > tests/play.tscn
for k in "$@"; do timeout ${T:-110} xvfb-run -a godot --path . --audio-driver Dummy --windowed --resolution ${R:-1120x630} res://tests/play.tscn -- $S $k 2>&1 | grep -aE '图|SCRIPT ERROR|Parse|SHADER|gd:[0-9]' -A1 | grep -avE "border_size|nav.gd|^--|material_|ALSA|^$|Godot Engine|Vulkan|leaked|still in use|GDScript back|Leaked|PagedAll|ShaderRD|never freed|Dependency" | head -${N:-14} & done; wait
