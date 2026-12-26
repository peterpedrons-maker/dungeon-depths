from ed import ed
ed('tamanho.ts',[("    const k = cotovelo(c.oE, m, 0.168 * H4, 0.15 * H4, -1);\n","""    // (a puxar, o cotovelo aponta quase para nós: dobra pouco à vista, e a manga não salta quando o corpo chega mais perto)
    const k0 = cotovelo(c.oE, m, 0.168 * H4, 0.15 * H4, -1);
    const s = mix(1, 0.45, de(t, PEGA4, 5));
    const k: P2 = [mix(mix(c.oE[0], m[0], 0.53), k0[0], s), mix(mix(c.oE[1], m[1], 0.53), k0[1], s)];
""")])
