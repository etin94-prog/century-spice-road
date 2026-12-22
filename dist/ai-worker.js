importScripts('game.js?v=mobile-audit','strategy.js?v=eight-rooms-1');
self.onmessage=({data})=>self.postMessage(chooseMove(data));
