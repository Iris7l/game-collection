# architecture textures: recolour CC0 sources into one palette -> dist/t/a_<mat>_{d,n,r}.webp
import numpy as np,colorsys,glob,sys
from PIL import Image,ImageFilter
def L(n,k,px): 
    f=glob.glob(f'assets_raw/tex/{n}/{k}.*');return np.asarray(Image.open(f[0]).convert('RGB').resize((px,px),Image.LANCZOS)).astype('f4')/255 if f else None
lum=lambda a:(a*[.3,.59,.11]).sum(2,keepdims=True)
def grey_to(a,c,k=1.,base=None): l=lum(a);l=l/l.mean();return np.clip(np.array(c)*(1+(l-1)*k),0,1)
def desat(a,s,g=1): l=lum(a);return np.clip((l+(a-l)*s)*g,0,1)
def out(m,src,fn,px=1024,rmul=1,radd=0,npx=None):
    d=L(src,'diff',px);x=fn(d) ;Image.fromarray((x*255).clip(0,255).astype('uint8')).save(f'dist/t/a_{m}_d.webp',quality=86)
    n=L(src,'nor',npx or 512);Image.fromarray((n*255).astype('uint8')).save(f'dist/t/a_{m}_n.webp',quality=86)
    r=L(src,'rough',512);r=lum(r) if r is not None else np.full((512,512,1),.7,'f4');ao=L(src,'ao',512);ao=lum(ao) if ao is not None else np.ones_like(r)
    r=np.clip(r*rmul+radd,0.05,1);Image.fromarray((np.concatenate([ao,r,ao*0],2)*255).astype('uint8')).save(f'dist/t/a_{m}_r.webp',quality=86);print(m,x.mean((0,1)).round(2),'rough',r.mean().round(2))
def paint(col,plaster=(.62,.6,.54)): # peeling: pinkish paint -> col, grey chips stay
    def f(a):
        sat=(a[:,:,0:1]-a[:,:,2:3]);w=np.clip((sat-.06)/.08,0,1);l=lum(a);p=l/np.median(l);return np.clip(np.array(col)*p*w+(np.array(plaster)*p)*(1-w),0,1)
    return f
J=dict(
 dado=lambda:out('dado','peeling_painted_wall',paint((.27,.43,.35)),rmul=.62),
 plaster=lambda:out('plaster','peeling_painted_wall',paint((.70,.69,.62),(.46,.43,.38)),rmul=1.0),
 ceil=lambda:out('ceil','painted_plaster_wall',lambda a:grey_to(a,(.66,.64,.58),2.0)),
 tile=lambda:out('tile','long_white_tiles',lambda a:desat(a,.55,.9),rmul=.8),
 brick=lambda:out('brick','worn_brick_wall',lambda a:np.clip(desat(a,1.2)*[.86,.66,.55],0,1)),
 concw=lambda:out('concw','worn_plaster_wall',lambda a:desat(a,.7,.85)),
 terrazzo=lambda:out('terrazzo','terrazzo_tiles',lambda a:grey_to(a,(.42,.42,.37),1.3),rmul=.7),
 wood=lambda:out('wood','old_wooden_floor_01',lambda a:np.clip(desat(a,.6)*[.62,.56,.52],0,1)),
 parquet=lambda:out('parquet','diagonal_parquet',lambda a:np.clip(desat(a,.75)*[.55,.5,.46],0,1),rmul=.8),
 conc=lambda:out('conc','concrete_floor_worn_001',lambda a:grey_to(a,(.36,.36,.34),1.6)),
 tilef=lambda:out('tilef','worn_tile_floor',lambda a:grey_to(a,(.36,.39,.37),.9)),
 kfloor=lambda:out('kfloor','worn_tile_floor',lambda a:desat(a,.8,1.25)),
 panelw=lambda:out('panelw','wood_cabinet_worn_long',lambda a:np.clip(desat(a,.75)*[.8,.72,.68],0,1)),
 step=lambda:out('step','concrete_wall_001',lambda a:grey_to(a,(.43,.42,.38),1.2)),
 poolt=lambda:out('poolt','long_white_tiles',lambda a:np.clip(lum(a)*np.array([.36,.68,.68]),0,1),rmul=.8),
 metalr=lambda:out('metalr','rusty_metal_02',lambda a:np.clip(desat(a,.9)*[.62,.52,.44],0,1)),
 pipe=lambda:out('pipe','green_metal_rust',lambda a:grey_to(a,(.33,.35,.32),1.4),512),
 lag=lambda:out('lag','rough_linen',lambda a:grey_to(a,(.60,.57,.49),3.0),512),
 rust=lambda:out('rust','rusty_metal_02',lambda a:np.clip(desat(a,1.)*[.55,.4,.3],0,1),512),
 frame=lambda:out('frame','green_metal_rust',lambda a:grey_to(a,(.55,.57,.5),1.2),512),
 doorg=lambda:out('doorg','green_metal_rust',lambda a:grey_to(a,(.24,.36,.29),1.2),512,rmul=1.1),
 doord=lambda:out('doord','wood_cabinet_worn_long',lambda a:np.clip(desat(a,.8)*[.75,.62,.55],0,1),512),
 iron=lambda:out('iron','green_metal_rust',lambda a:grey_to(a,(.22,.25,.24),1.5),512),
 snow=lambda:out('snow','snow_floor',lambda a:grey_to(a,(.80,.84,.90),.35),512),
 coal=lambda:out('coal','concrete_debris',lambda a:grey_to(a,(.045,.045,.05),1.5),512,rmul=.7),
)
for k in(sys.argv[1:] or J): J[k]()
