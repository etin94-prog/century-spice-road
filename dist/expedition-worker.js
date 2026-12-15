importScripts('cards.js','expedition-data.js','expedition-engine.js?v=mobile-audit','combinations.js?v=mobile-audit','combination-ai.js?v=routes-1','expedition-ai.js?v=routes-1');
self.onmessage=({data})=>self.postMessage(chooseMove(data));
