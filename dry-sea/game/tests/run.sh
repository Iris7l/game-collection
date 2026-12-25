#!/usr/bin/env bash
# tests/run.sh 名字 [参数]：无画面运行一个测试场景，限时，只留有用的输出。
cd "$(dirname "$0")/.."; n=$1; shift
printf '[gd_scene load_steps=2 format=3]\n[ext_resource type="Script" path="res://tests/%s.gd" id="1"]\n[node name="T" type="Node"]\nscript=ExtResource("1")\n' $n > tests/$n.tscn
timeout ${T:-60} godot --headless --path . res://tests/$n.tscn -- "$@" 2>&1 | grep -avE '^$|Godot Engine|Leaked inst|Dependency|leaked at exit|PagedAllocator|still in use|resource.cpp|object.cpp|never freed|ShaderRD|Compressed size|GDScript backtrace|most reachable|nav_mesh_queries|\[[0-9]\] (path|_ready|reach)|border_size|nav_mesh_generator|<anonymous lambda>|\[0\] bake' | head -${N:-40}
