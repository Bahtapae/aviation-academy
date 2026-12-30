# run.sh <what> <spp> <size> [outdir]: four workers, one thread each
cd /root/bl; mkdir -p ${4:-/root/bl/pv/}; for k in 0 1 2 3; do FORCE=$FORCE OUT=${4:-/root/bl/pv/} SPP=$2 SIZE=$3 env/bin/python plates.py $1 $k/4 2>&1 | grep --line-buffered -E "^BAD|^OK" >> /root/bl/run.log & done; wait; echo "DONE $1" >> /root/bl/run.log
