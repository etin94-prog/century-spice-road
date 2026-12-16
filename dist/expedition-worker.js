importScripts('cards.js','expedition-data.js','expedition-engine.js?v=mobile-audit','combinations.js?v=mobile-audit','combination-ai.js?v=p2-ai-3','expedition-ai.js?v=p2-ai-3');
self.onmessage=({data})=>self.postMessage(chooseMove(data));
