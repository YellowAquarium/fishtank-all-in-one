// Gives the browser worker code the globals it expects when it runs under Node.
globalThis.self = globalThis;
