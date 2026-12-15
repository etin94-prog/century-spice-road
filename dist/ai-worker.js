importScripts('game.js?v=mobile-audit','strategy.js?v=p4-hell-1');
self.onmessage=({data})=>self.postMessage(chooseMove(data));
