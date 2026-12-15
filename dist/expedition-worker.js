importScripts('cards.js','expedition-data.js','expedition-engine.js?v=mobile-audit','combinations.js?v=mobile-audit','combination-ai.js?v=voyage-2','expedition-ai.js?v=voyage-2');
self.onmessage=({data})=>self.postMessage(chooseMove(data));
