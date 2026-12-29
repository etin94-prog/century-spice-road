// A direct line between the shared screen and one phone (WebRTC data channels), for the real-time tables: a finger's
// moves reach the TV in a few milliseconds instead of going round through the room's server. The room only carries the
// handshake, in the shapes its rules allow: the TV's half in the phone's view, the phone's half as a few short requests
// (128 characters each). So a handshake is packed down to what differs: name, password, fingerprint, addresses.
// Two channels: "s" (every message arrives, in order: touches, keys, the state) and "f" (moves: a late one is dropped).
const TvLink = (() => {
  const servers = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };
  const b64 = (hex) => btoa(String.fromCharCode(...hex.split(":").map((x) => parseInt(x, 16)))).replace(/=+$/, "");
  const hex = (text) => [...atob(text)].map((c) => c.charCodeAt(0).toString(16).padStart(2, "0").toUpperCase()).join(":");
  function pack(sdp) {
    const one = (name) => new RegExp("^a=" + name + ":(.*)$", "m").exec(sdp)[1].trim();
    const found = { host: [], srflx: [] };
    for (const m of sdp.matchAll(/^a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ (host|srflx)/gim)) found[m[3].toLowerCase()].push(m[1] + "/" + m[2]);
    const addresses = [...new Set(found.host)].slice(0, 3).map((a) => "h" + a).concat([...new Set(found.srflx)].slice(0, 2).map((a) => "s" + a));
    return [one("ice-ufrag"), one("ice-pwd"), b64(one("fingerprint").split(" ")[1]), ...addresses].join("|");
  }
  function unpack(text, type) {
    const [name, password, print, ...addresses] = text.split("|");
    if (!/^[\w+/-]{4,256}$/.test(name) || !/^[\w+/-]{22,256}$/.test(password) || !/^[\w+/]{43}$/.test(print)) throw Error("bad handshake");
    const lines = ["v=0", "o=- 1 1 IN IP4 127.0.0.1", "s=-", "t=0 0", "a=group:BUNDLE 0", "m=application 9 UDP/DTLS/SCTP webrtc-datachannel", "c=IN IP4 0.0.0.0",
      "a=ice-ufrag:" + name, "a=ice-pwd:" + password, "a=fingerprint:sha-256 " + hex(print), "a=setup:" + (type === "offer" ? "actpass" : "active"),
      "a=mid:0", "a=sctp-port:5000", "a=max-message-size:262144"];
    addresses.slice(0, 5).forEach((a, i) => {
      const [, kind, host, port] = /^([hs])([\w.:-]+)\/(\d+)$/.exec(a) || [];
      if (host) lines.push("a=candidate:" + (i + 1) + " 1 udp " + (kind === "h" ? 2113937151 - i : 1677729535 - i) + " " + host + " " + port + " typ " + (kind === "h" ? "host" : "srflx raddr 0.0.0.0 rport 0"));
    });
    return { type, sdp: lines.join("\r\n") + "\r\n" };
  }
  // Addresses are found within a second; a slow lookup outside must not hold up two devices in one room.
  const gathered = (pc) => new Promise((ok) => {
    if (pc.iceGatheringState === "complete") return ok();
    pc.addEventListener("icegatheringstatechange", () => pc.iceGatheringState === "complete" && ok());
    setTimeout(ok, 1500);
  });
  // on: { open(), message(data), closed(), track(stream) }
  function base(on) {
    const pc = new RTCPeerConnection(servers), line = { pc, sure: null, fast: null, open: false, heard: 0 };
    let over = false;
    line.close = () => { over = true; line.open = false; try { pc.close(); } catch {} };
    const lost = () => { if (over) return; line.close(); on.closed?.(); };
    line.lost = lost;
    line.adopt = (channel) => {
      if (channel.label === "s") line.sure = channel; else line.fast = channel;
      channel.onmessage = async (e) => {
        line.heard = performance.now();
        let data;
        try { data = JSON.parse(e.data); } catch { return; }
        // The picture is agreed on over the line itself, once it stands.
        if (data?.sdp) {
          try {
            await pc.setRemoteDescription(data.sdp);
            if (data.sdp.type === "offer") { await pc.setLocalDescription(await pc.createAnswer()); line.send({ sdp: pc.localDescription }); }
          } catch (error) { console.warn("TvLink picture", error); }
          return;
        }
        on.message?.(data);
      };
      channel.onclose = lost;
      if (channel.label === "s") {
        const ready = () => { if (line.open || over) return; line.open = true; line.heard = performance.now(); on.open?.(); };
        if (channel.readyState === "open") ready(); else channel.onopen = ready;
      }
    };
    pc.addEventListener("connectionstatechange", () => { if (pc.connectionState === "failed") lost(); });
    line.send = (data, fast) => {
      const channel = fast && line.fast?.readyState === "open" ? line.fast : line.sure;
      if (channel?.readyState !== "open") return false;
      try { channel.send(JSON.stringify(data)); return true; } catch { return false; }
    };
    return line;
  }
  async function offer(on) {
    const line = base(on), { pc } = line;
    line.adopt(pc.createDataChannel("s"));
    line.adopt(pc.createDataChannel("f", { ordered: false, maxRetransmits: 0 }));
    await pc.setLocalDescription(await pc.createOffer());
    await gathered(pc);
    line.text = pack(pc.localDescription.sdp);
    line.answer = (text) => pc.setRemoteDescription(unpack(text, "answer"));
    // The table's picture for the phone, added when the line is up.
    line.picture = async (track, stream) => {
      const sender = pc.addTrack(track, stream);
      await pc.setLocalDescription(await pc.createOffer());
      line.send({ sdp: pc.localDescription });
      try {
        const p = sender.getParameters();
        p.degradationPreference = "maintain-framerate";
        for (const e of p.encodings || []) e.maxBitrate = 1800000;
        await sender.setParameters(p);
      } catch {}
    };
    return line;
  }
  async function answer(text, on) {
    const line = base(on), { pc } = line;
    pc.addEventListener("datachannel", (e) => line.adopt(e.channel));
    pc.addEventListener("track", (e) => { try { e.receiver.jitterBufferTarget = 0; e.receiver.playoutDelayHint = 0; } catch {} on.track?.(e.streams[0] || new MediaStream([e.track])); });
    await pc.setRemoteDescription(unpack(text, "offer"));
    await pc.setLocalDescription(await pc.createAnswer());
    await gathered(pc);
    line.text = pack(pc.localDescription.sdp);
    return line;
  }
  return { offer, answer, supported: typeof RTCPeerConnection === "function" };
})();
if (typeof window !== "undefined") window.TvLink = TvLink;
