import re
def ed(f,prs):
    s=open(f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a[:60],s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
ed(B+'audio.ts',[
("  private duckUntil = 0; // até quando o ambiente fica mais baixo (uma porta, um erro)\n","  private duckUntil = 0; // até quando o ambiente fica mais baixo (uma porta, um erro)\n  private corte = [0, 0]; // (cap. 7) de quando a quando o ar do lugar se CALA de vez, em seco\n"),
("      abre: (secs) => void (this.duckUntil = Math.max(this.duckUntil, this.ac!.currentTime + secs)),\n","      abre: (secs) => void (this.duckUntil = Math.max(this.duckUntil, this.ac!.currentTime + secs)),\n      corta: (secs, delay = 0) => {\n        const t = this.ac!.currentTime + delay;\n        this.corte = [t, t + secs];\n        this.paramAt = 0;\n      },\n"),
("    const duck = (a.paused ? 0.45 : 1) * (now < this.duckUntil ? 0.5 : 1);","    const mudo = now > this.corte[0] - 0.1 && now < this.corte[1];\n    const duck = mudo ? 0 : (a.paused ? 0.45 : 1) * (now < this.duckUntil ? 0.5 : 1);"),
("* (0.85 + 0.15 * wm) * this.qTone * vw : 0, now, 0.4);","* (0.85 + 0.15 * wm) * this.qTone * vw : 0, mudo ? Math.max(now, this.corte[0]) : now, mudo ? 0.02 : 0.4);"),
("      this.c4Fontes(now, amb, on);","      this.c4Fontes(now, amb, on && !mudo);"),
])
ed(B+'audioCap4.ts',[("  abre(secs: number): void; // o ambiente baixa por uns segundos\n","  abre(secs: number): void; // o ambiente baixa por uns segundos\n  corta(secs: number, delay?: number): void; // o ambiente cala-se de repente, por inteiro (cap. 7)\n")])
