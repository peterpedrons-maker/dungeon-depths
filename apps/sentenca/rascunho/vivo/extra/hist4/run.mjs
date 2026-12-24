globalThis.window = globalThis; globalThis.location = { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.matchMedia = () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener = () => {};
globalThis.document = { createElement: () => ({ getContext: () => null, style: {} }), documentElement: { style: {} }, addEventListener() {}, body: { style: {} } };
await import(process.argv[2]);
