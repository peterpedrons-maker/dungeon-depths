R='/home/user/dungeon-depths/apps/sentenca/'
T={}
def ed(f,a,b,n=1):
    s=T.get(f) or open(R+f).read()
    assert s.count(a)==n,(f,s.count(a),a[:90]); T[f]=s.replace(a,b)
M='src/scene/musicConto.ts'; A='src/scene/audio.ts'; B='tools/build_audio.py'
ed(B,"    AR = lambda a, d, r, f1, f2: fade(rd(p('breathing_tired.wav'), a, d, rate(r, 'highpass=f=450,lowpass=f=3800')), f1, f2)\n","    AR = lambda a, d, r, f1, f2: fade(rd(p('breathing_tired.wav'), a, d, 'aresample=44100,' + rate(r, 'highpass=f=450,lowpass=f=3800')), f1, f2)\n    PU = lambda r: level(AR(0.12, 0.8 * r, r, 0, 0), 0.12, 0.9)[:int(0.8 * SR)] * np.linspace(0, 1, int(0.8 * SR))[:int(0.8 * SR)] ** 1.3  # (cresce até a parada)\n")
ed(B,"P = [(nrm(AR(0.12, 0.62, r, 0.3, 0.03)), t, g) for r, t, g in ((0.86, 0.0, 0), (1.0, 0.12, -2), (1.14, 0.2, -4), (0.93, 0.08, -3), (1.25, 0.28, -7), (1.07, 0.05, -5))]","P = [(nrm(fade(PU(r), 0, 0.05)), t, g) for r, t, g in ((0.62, 0.0, 0), (0.7, 0.04, -2), (0.78, 0.08, -3), (0.56, 0.02, -3), (0.86, 0.1, -6))]")
ed(B,"ele = fade(rd(p('ogalaughter.ogg'), 9.82, 1.3, rate(0.98, 'highpass=f=110,lowpass=f=3000')), 0.02, 0.3)","ele = fade(rd(p('ogalaughter.ogg'), 9.86, 1.32, 'highpass=f=110,lowpass=f=3000'), 0.02, 0.35)")
# música
ed(M,"canta('cello', [...JM, [60, 3]].map(([m, u], i): [number, number] => [i < 7 ? m - 24 : 48, u]), t, p, 0.4,","canta('cello', [...JM, [60, 3]].map(([m, u], i): [number, number] => [i < 7 ? m - 24 : 48, u]), t, p, 0.32,")
ed(M,"long('contrabass', m, na(u), na(w) + 0.25, 0.3 + 0.03 * i, { fadeIn: 0.25,","long('contrabass', m, na(u), na(w) + 0.25, 0.17 + 0.06 * i, { fadeIn: 0.25,")
ed(M,"timp(m < 36 ? m + 12 : m, na(u), 0.13 + 0.03 * i, 1.6);","timp(m < 36 ? m + 12 : m, na(u), 0.07 + 0.045 * i, 1.6);")
ed(M,"ressoa('cello', 59, 0, 0.26, 2.6, 0.8, { fadeIn: 0.02, pan: -0.15 });\n      ressoa('clarinet', 71, 0, 0.24, 2.6, 0.8, { fadeIn: 0.02, pan: 0.1 });","ressoa('cello', 59, 0, 0.27, 2.5, 0.7, { fadeIn: 0.02, pan: -0.15, verb: 0.6 });\n      ressoa('clarinet', 71, 0, 0.26, 2.5, 0.7, { fadeIn: 0.02, pan: 0.1, verb: 0.6 });")
ed(M,"long('contrabass', 34, 0, 20, 0.4, {","long('contrabass', 34, 0, 20, 0.31, {")
ed(M,"long('contrabass', 46, 0.1, 20, 0.15,","long('contrabass', 46, 0.1, 20, 0.11,")
ed(M,"long('cello', 46, 0.3, 20, 0.15,","long('cello', 46, 0.3, 20, 0.12,")
ed(M,"canta('clarinet', JM, 0, b, 0.36,","canta('clarinet', JM, 0, b, 0.42,")
# efeitos
ed(A,"s('boom', 0.4, 0.62, 0, 0.7, 0, 300); s('bounce1', 0.34, 0.42, 0, 0.6, 0, 900);","s('boom', 0.26, 0.62, 0, 0.7, 0, 300); s('bounce1', 0.26, 0.42, 0, 0.6, 0, 900);")
ed(A,"juiz('puxa', 0.24,","juiz('puxa', 0.13,"); ed(A,"juiz('solta', 0.24,","juiz('solta', 0.15,")
for f,s in T.items(): open(R+f,'w').write(s)
