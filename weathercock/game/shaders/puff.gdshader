shader_type spatial;
render_mode unshaded,shadows_disabled,cull_disabled,depth_draw_never;
void fragment(){ float d=length(UV-.5)*2.0; ALBEDO=COLOR.rgb; ALPHA=COLOR.a*smoothstep(1.0,.25,d)*.8; }
