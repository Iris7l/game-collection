# subset fonts to the characters the game uses + common 3500
import glob,subprocess,re
t="".join(open(f,encoding="utf8").read() for f in glob.glob("game/src/*.gd"))
s=set(t)|set("".join(chr(c) for c in range(32,127)))|set("，。！？：；、“”‘’（）《》—…·←→↑↓％°×＋－★☆○●◆◇▲▼✓")
s={c for c in s if ord(c)>=32};open("/tmp/chars.txt","w",encoding="utf8").write("".join(sorted(s)));print(len(s))
subprocess.run(["fonttools","varLib.instancer","/tmp/fz/noto.ttf","wght=500","-o","/tmp/fz/noto500.ttf"],capture_output=True) if not glob.glob("/tmp/fz/noto500.ttf") else 0
for a,b in(("/tmp/fz/noto500.ttf","body.ttf"),("/tmp/fz/s/SmileySans-Oblique.ttf","title.ttf")): subprocess.run(["pyftsubset",a,"--text-file=/tmp/chars.txt","--output-file=game/assets/font/"+b,"--layout-features=*","--no-hinting"],check=True)
