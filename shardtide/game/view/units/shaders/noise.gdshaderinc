// One tiling 64^3 texture feeds everything. r = smooth fbm, g = fine grain, b = distance to craquelure lines (small cells), a = distance to fracture lines (big cells)
uniform sampler3D pottery_noise : filter_linear_mipmap, repeat_enable, hint_default_white;
