importScripts('splendor-data.js','splendor-engine.js?v=p4-hell-1','splendor-expansions.js');
onmessage=e=>postMessage(chooseMove(e.data));
