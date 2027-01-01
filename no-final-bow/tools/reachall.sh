cd "$(dirname "$0")/.." || exit 1; mkdir -p .tmp; export R=${R:-2}
run(){ timeout 100 env "${@:2}" node tools/reach.mjs > .tmp/r_$1 2>&1; }
run 0 S=K1 ONLY='cellar|foyer|sea' &
run 1 A=rose,dash,slam F=g1 S=F1 X=20 Y=18 ONLY='carnival|foyer' &
run 2 A=rose,dash,slam,claw F=g1 S=C5 X=40 Y=16 ONLY='frost|carnival' &
run 3 A=rose,dash,slam,claw,dj F=g1,g2 S=R1 X=8 Y=24 ONLY='frost' &
wait
run 4 A=rose,dash,slam,claw,dj F=g1,g2 S=F1 X=20 Y=18 ONLY='loft|foyer' &
run 5 A=rose,dash,slam,claw,dj,hook F=g1,g2 S=L5 X=20 Y=14 ONLY='stage|loft' &
run 6 A=rose,dash,slam F=g1 S=K3 X=12 Y=27 ONLY='cellar' &
run 7 A=rose,dash,slam F=g1 S=S3 X=5 Y=28 ONLY='sea' &
wait; for i in 0 1 2 3 4 5 6 7; do echo "== $i"; cat .tmp/r_$i; done
