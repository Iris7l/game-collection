void light(){ float nl=dot(NORMAL,LIGHT); float w=smoothstep(-.12,.72,nl); DIFFUSE_LIGHT+=w*ATTENUATION*LIGHT_COLOR/PI; }
