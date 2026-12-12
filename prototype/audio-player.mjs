const masterVolume = 0.52;
const fadeSeconds = 0.28;
const effectDeadline = 0.16;

export function createAudioPlayer({ Context, fetchAudio, tracks, effects = {} }) {
  const effectUrls = Object.values(effects).map(effect => effect.url);
  const buffers = new Map();
  const lastEffect = new Map();
  let context;
  let master;
  let muted = false;
  let requested = null;
  let playing = null;
  let version = 0;

  function load(url) {
    if (!buffers.has(url)) {
      const buffer = fetchAudio(url)
        .then(response => {
          if (!response.ok) throw new Error('Audio unavailable');
          return response.arrayBuffer();
        })
        .then(data => context.decodeAudioData(data))
        .catch(() => {
          buffers.delete(url);
          return null;
        });
      buffers.set(url, buffer);
    }
    return buffers.get(url);
  }

  function startClip(buffer, loop, volume) {
    const gain = context.createGain();
    gain.gain.value = volume;
    gain.connect(master);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    source.connect(gain);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    source.start();
    return { source, gain };
  }

  function fadeOut() {
    if (!playing) return;
    const now = context.currentTime;
    playing.gain.gain.setTargetAtTime(0, now, 0.055);
    playing.source.stop(now + fadeSeconds);
    playing = null;
  }

  async function refresh() {
    const ticket = ++version;
    if (!context || context.state !== 'running') return;
    const track = requested;
    if (track === null) {
      fadeOut();
      return;
    }
    if (playing?.track === track) return;
    const buffer = await load(tracks[track]);
    if (!buffer || ticket !== version || context.state !== 'running') return;

    fadeOut();
    playing = { track, ...startClip(buffer, true, 0) };
    playing.gain.gain.setTargetAtTime(1, context.currentTime, 0.055);
  }

  return {
    async activate() {
      if (!Context) return;
      try {
        if (!context) {
          context = new Context();
          master = context.createGain();
          master.gain.value = muted ? 0 : masterVolume;
          master.connect(context.destination);
        }
        if (context.state !== 'running') await context.resume();
        for (const url of effectUrls) load(url);
        await refresh();
      } catch {
        // The game remains playable when browser audio is unavailable.
      }
    },
    select(track) {
      requested = track;
      return refresh();
    },
    async playEffect(name) {
      const effect = effects[name];
      if (!effect || muted || context?.state !== 'running') return;
      const time = context.currentTime;
      if (time - (lastEffect.get(name) ?? -Infinity) < effect.minGap) return;
      lastEffect.set(name, time);
      const buffer = await load(effect.url);
      if (!buffer || muted || context.state !== 'running' || context.currentTime - time > effectDeadline) return;
      startClip(buffer, false, effect.volume);
    },
    setMuted(value) {
      muted = value;
      if (master) master.gain.setTargetAtTime(muted ? 0 : masterVolume, context.currentTime, 0.025);
    },
  };
}
