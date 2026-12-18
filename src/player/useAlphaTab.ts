import { useEffect, useRef, useState } from 'react';
import * as alphaTab from '@coderline/alphatab';

export type DisplayMode = 'tab' | 'notation' | 'both';
export type Layout = 'page' | 'horizontal';

export interface ViewOptions {
  display: DisplayMode;
  layout: Layout;
  zoom: number;
}

export const STAVE_PROFILE: Record<DisplayMode, alphaTab.StaveProfile> = {
  tab: alphaTab.StaveProfile.Tab,
  notation: alphaTab.StaveProfile.Score,
  both: alphaTab.StaveProfile.ScoreTab,
};

export interface PlayerStatus {
  rendering: boolean;
  soundFontProgress: number;
  playerReady: boolean;
  playing: boolean;
  error: string | null;
}

/**
 * Creates one alphaTab instance on `host` for the life of the component and
 * exposes playback/render status as React state.
 */
export function useAlphaTab(
  host: React.RefObject<HTMLDivElement | null>,
  scroller: React.RefObject<HTMLDivElement | null>,
  initial: ViewOptions,
) {
  const apiRef = useRef<alphaTab.AlphaTabApi | null>(null);
  const [api, setApi] = useState<alphaTab.AlphaTabApi | null>(null);
  const [score, setScore] = useState<alphaTab.model.Score | null>(null);
  const [status, setStatus] = useState<PlayerStatus>({
    rendering: true,
    soundFontProgress: 0,
    playerReady: false,
    playing: false,
    error: null,
  });

  useEffect(() => {
    if (!host.current) return;
    const base = import.meta.env.BASE_URL;
    const instance = new alphaTab.AlphaTabApi(host.current, {
      core: { fontDirectory: `${base}font/` },
      display: {
        staveProfile: STAVE_PROFILE[initial.display],
        layoutMode: initial.layout === 'page' ? alphaTab.LayoutMode.Page : alphaTab.LayoutMode.Horizontal,
        scale: initial.zoom,
      },
      player: {
        playerMode: alphaTab.PlayerMode.EnabledSynthesizer,
        soundFont: `${base}soundfont/sonivox.sf2`,
        scrollElement: scroller.current ?? undefined,
      },
    });
    const update = (patch: Partial<PlayerStatus>) => setStatus((s) => ({ ...s, ...patch }));
    instance.scoreLoaded.on((s) => setScore(s));
    instance.renderStarted.on(() => update({ rendering: true }));
    instance.renderFinished.on(() => update({ rendering: false }));
    instance.soundFontLoad.on((e) => update({ soundFontProgress: e.total ? e.loaded / e.total : 0 }));
    instance.playerReady.on(() => update({ playerReady: true, soundFontProgress: 1 }));
    instance.playerStateChanged.on((e) => update({ playing: e.state === alphaTab.synth.PlayerState.Playing }));
    instance.error.on((e) => update({ error: e.message, rendering: false }));
    apiRef.current = instance;
    if (import.meta.env.DEV || new URLSearchParams(location.search).has('debug')) (window as unknown as { tabforgeApi: unknown }).tabforgeApi = instance;
    setApi(instance);
    return () => {
      instance.destroy();
      apiRef.current = null;
    };
    // The instance lives for the whole page; view options are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { api, score, status };
}

export function applyView(api: alphaTab.AlphaTabApi, view: ViewOptions): void {
  api.settings.display.staveProfile = STAVE_PROFILE[view.display];
  api.settings.display.layoutMode = view.layout === 'page' ? alphaTab.LayoutMode.Page : alphaTab.LayoutMode.Horizontal;
  api.settings.display.scale = view.zoom;
  api.updateSettings();
  api.render();
}
