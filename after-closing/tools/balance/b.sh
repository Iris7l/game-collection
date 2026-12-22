python3 data.py && g++ -O3 -march=native -std=c++20 -pthread sim.cpp -o sim 2>&1 | grep -E "error"
true
