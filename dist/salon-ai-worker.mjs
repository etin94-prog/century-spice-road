// The computer players of the shared TV screen think here, beside the page (salon-board-tv.mjs).
import { browserAction } from "./salon-room-engine.mjs?v=tv-1";
onmessage = async (e) => postMessage(await browserAction(e.data));
