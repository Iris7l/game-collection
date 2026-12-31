# 把原创曲的三层转成 ogg 放进游戏，换掉旧曲子；三层合起来的响度对齐到别的曲子（-14.6 LUFS）
D=/root/tl_game/game/audio/music; export D
MAP="own1:ch1c own2:ch2a own3:ch3b own4:ch4b own5:ch5b own6:ch6a own7:ch7c own8:night own9:night4 own10:night5 own11:night6 own12:boss3 own13:final own14:ch6c own15:zero own16:night8 own17:ch5c"
mkdir -p /root/am/oldmus
one(){ o=${1%%:*}; n=${1##*:}; W=/root/am/own/$o
 [ -f ${W}_3.wav ] || { echo "缺 $o"; return; }
 [ -f $D/${n}_1.ogg ] && [ $D/${n}_1.ogg -nt ${W}_3.wav ] && return
 L=$(ffmpeg -hide_banner -i ${W}_1.wav -i ${W}_2.wav -i ${W}_3.wav -filter_complex "amix=3:normalize=0,ebur128" -f null - 2>&1 | grep "I:" | tail -1 | grep -o '[-0-9.]*' | head -1)
 g=$(python3 -c "print('%.2f'%(-14.6-($L)))")
 for i in 1 2 3; do ffmpeg -v error -y -i ${W}_$i.wav -af "volume=${g}dB" -c:a libvorbis -q:a 4 $D/${n}_$i.ogg; done
 [ -f $D/$n.ogg ] && mv $D/$n.ogg $D/$n.ogg.import /root/am/oldmus/
 echo "$o -> $n  $L LUFS, $g dB, $(du -ch $D/${n}_?.ogg | tail -1 | cut -f1)"; }
export -f one; echo $MAP | tr ' ' '\n' | xargs -P${1:-3} -I{} bash -c 'one {}'
