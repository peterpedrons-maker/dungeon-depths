globalThis.window ??= globalThis; globalThis.location ??= { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage ??= { getItem: () => null, setItem() {} };
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener ??= () => {}; globalThis.document ??= { createElement: () => ({ getContext: () => null, style: {} }), documentElement: { style: {} }, addEventListener() {}, body: { style: {} } };
const M = await import('./novo.mjs'); M.CONTOS[4].planos.find(p=>p.nr===12).f(5.9,70); const [X,Y,h]=globalThis.OMB; console.log(X,Y,h);
for (const a of [48,50,52,54,56,58,60]) { const d=X-4.6-a; console.log(a,(Y-0.808*h+(d>0?0.42*d+0.043*d*d:0.05*d)).toFixed(1)); }
