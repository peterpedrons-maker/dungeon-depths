# var.sh fase salas vistas [cel]
cd $(dirname $0); timeout 1500 node fotos.mjs $1 $2 $3 $4 > $1.log 2>&1; echo fim >> $1.log
