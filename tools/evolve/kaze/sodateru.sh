# 種をまき、植え、使われた草の子をまく。sh sodateru.sh 濃さ 回数 あばれる草の損(.45 16 .06 で g021)
gcc -O3 -march=native -ffast-math -fopenmp ueru.c -o /tmp/kaze/ueru -lm; for k in $(seq 0 $2); do python3 kusa.py $k >/tmp/kaze/k.txt; n=2; [ $k = $2 ] && n=6; echo "$k $(/tmp/kaze/ueru $1 $n $3 | tail -1)"; done
