export type BurstEvent = {
  origin: [number, number, number];
  spread: [number, number, number];
  colors: string[];
  count: number;
  power: number;
  gravity: number;
};

type SceneEvents = {
  shake: undefined;
  santa: undefined;
  photo: undefined;
  lock: boolean;
  burst: BurstEvent;
};

type Handler<K extends keyof SceneEvents> = (payload: SceneEvents[K]) => void;

const handlers: { [K in keyof SceneEvents]: Set<Handler<K>> } = {
  shake: new Set(),
  santa: new Set(),
  photo: new Set(),
  lock: new Set(),
  burst: new Set(),
};

export function listen<K extends keyof SceneEvents>(
  event: K,
  handler: Handler<K>,
) {
  handlers[event].add(handler);
  return () => {
    handlers[event].delete(handler);
  };
}

export function send<K extends keyof SceneEvents>(
  event: K,
  ...payload: SceneEvents[K] extends undefined ? [] : [SceneEvents[K]]
) {
  for (const handler of handlers[event]) {
    handler(payload[0] as SceneEvents[K]);
  }
}
