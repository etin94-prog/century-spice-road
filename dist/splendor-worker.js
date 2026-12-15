importScripts('splendor-data.js','splendor-engine.js?v=p4-hell-1','splendor-expansions.js?v=routes-1');
onmessage=e=>postMessage(chooseMove(e.data));
