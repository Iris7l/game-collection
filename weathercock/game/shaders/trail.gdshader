shader_type spatial;
render_mode unshaded,shadows_disabled,cull_disabled,depth_draw_never;
void fragment(){ ALBEDO=COLOR.rgb; ALPHA=COLOR.a; }
