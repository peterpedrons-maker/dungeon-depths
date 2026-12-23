JS="$(sed "s|__CANDS__|$1|" vis.js)" node v.mjs x_ "" | sed 's/\\n/\n/g'
