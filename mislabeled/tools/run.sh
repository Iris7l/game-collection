cd "$(dirname "$0")"
# 种子 目标交换数
for cfg in "11 2" "12 3" "13 5" "14 6"; do for r in w1 w1b w2 w2b w3 w3b w4 w4b w5 w5s w5b w6 w6b x1 x2 x3 x4 d1 d2 d3 c1 c2 c3; do echo "$r 60 $cfg"; done; done | xargs -P 3 -L 1 ./mine
