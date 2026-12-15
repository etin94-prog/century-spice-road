importScripts('game.js?v=mobile-audit','strategy.js?v=voyage-2');
self.onmessage=({data})=>self.postMessage(chooseMove(data));
