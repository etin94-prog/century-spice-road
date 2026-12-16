importScripts('game.js?v=mobile-audit','strategy.js?v=p2-ai-1');
self.onmessage=({data})=>self.postMessage(chooseMove(data));
