importScripts('splendor-data.js','splendor-engine.js?v=eight-rooms-1','splendor-expansions.js?v=routes-1');
onmessage=e=>postMessage(chooseMove(e.data));
