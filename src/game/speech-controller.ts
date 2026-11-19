export type PlaybackResult = "done" | "stopped" | "error";
type Status = { playing: boolean; didJustFinish: boolean; duration: number; error?: string | null };
type Player = {
  play: () => void; pause: () => void; remove: () => void;
  addListener: (event: "playbackStatusUpdate", listener: (status: Status) => void) => { remove: () => void };
};
export type SpeechRequest = {
  text: string; source?: number | { uri?: string }; language?: string; rate?: number;
  onStart?: () => void; onDone?: () => void; onStopped?: () => void; onError?: () => void;
};
type Dependencies = {
  createPlayer: (source: NonNullable<SpeechRequest["source"]>) => Player;
  stopDevice: () => Promise<unknown>;
  speakDevice: (text: string, options: {
    language: string; rate: number; onStart: () => void; onDone: () => void;
    onStopped: () => void; onError: () => void;
  }) => void;
};

/** One foreground utterance at a time, including fallback speech and conversation turns. */
export function createSpeechController(deps: Dependencies) {
  let current: { owner: symbol; cancel: () => void } | undefined;
  function stop(owner?: symbol) {
    if (owner && current?.owner !== owner) return;
    current?.cancel();
    void deps.stopDevice().catch(() => {});
  }
  function play(owner: symbol, request: SpeechRequest): Promise<PlaybackResult> {
    stop();
    return new Promise((resolve) => {
      let player: Player | undefined;
      let subscription: { remove: () => void } | undefined;
      let timer: ReturnType<typeof setTimeout> | undefined;
      let started = false;
      let settled = false;
      let deviceFallback = false;
      const job = { owner, cancel: () => finish("stopped") };
      current = job;
      const live = () => !settled && current === job;
      function cleanup() {
        clearTimeout(timer);
        subscription?.remove(); subscription = undefined;
        try { player?.pause(); player?.remove(); } catch { /* Already released by the host. */ }
        player = undefined;
      }
      function finish(result: PlaybackResult) {
        if (settled) return;
        settled = true;
        cleanup();
        if (current === job) current = undefined;
        if (result === "done") request.onDone?.();
        if (result === "stopped") request.onStopped?.();
        if (result === "error") request.onError?.();
        resolve(result);
      }
      function start() {
        if (!live() || started) return;
        started = true; request.onStart?.();
      }
      function fallback() {
        if (!live() || deviceFallback) return;
        deviceFallback = true;
        cleanup();
        timer = setTimeout(() => { if (live()) { void deps.stopDevice().catch(() => {}); finish("error"); } }, 60_000);
        try {
          deps.speakDevice(request.text, {
            language: request.language ?? "es-MX", rate: request.rate ?? 0.9,
            onStart: start,
            onDone: () => { if (live()) finish("done"); },
            onStopped: () => { if (live()) finish("stopped"); },
            onError: () => { if (live()) finish("error"); },
          });
        } catch { finish("error"); }
      }
      void (async () => {
        await deps.stopDevice().catch(() => {});
        if (!live()) return;
        if (!request.source) { fallback(); return; }
        try {
          player = deps.createPlayer(request.source);
          timer = setTimeout(fallback, 15_000);
          subscription = player.addListener("playbackStatusUpdate", (status) => {
            if (!live() || deviceFallback) return;
            if (status.error) { fallback(); return; }
            if (status.didJustFinish) { finish("done"); return; }
            if (status.playing && !started) {
              start(); clearTimeout(timer);
              timer = setTimeout(fallback, Math.max(15_000, status.duration * 1000 + 10_000));
            }
          });
          player.play();
        } catch { fallback(); }
      })();
    });
  }
  return { play, stop };
}
