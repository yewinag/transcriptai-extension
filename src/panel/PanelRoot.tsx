import { useEffect, useState } from 'react';
import type { VideoInfo } from '../types/video';
import { App } from './App';
import type { PanelDeps } from './deps';

interface PanelRootProps {
  deps: PanelDeps;
  /** Calls back with the page's video now and on every change; returns a stop function. */
  watchVideo: (onChange: (video: VideoInfo | null) => void) => () => void;
  /** Calls back when the toolbar icon is clicked; returns a stop function. */
  onToggleRequest: (handler: () => void) => () => void;
  /** Tells the mount layer what is shown, so it can size or hide its container. */
  onLayoutChange: (layout: PanelLayout) => void;
}

export type PanelLayout = 'hidden' | 'open' | 'collapsed';

/** Shows the panel on video pages only. Open by default; the user can hide it. */
export function PanelRoot({ deps, watchVideo, onToggleRequest, onLayoutChange }: PanelRootProps) {
  const [video, setVideo] = useState<VideoInfo | null>(null);
  const [open, setOpen] = useState(true);

  useEffect(() => watchVideo(setVideo), [watchVideo]);
  useEffect(() => onToggleRequest(() => setOpen((value) => !value)), [onToggleRequest]);
  const layout: PanelLayout = video === null ? 'hidden' : open ? 'open' : 'collapsed';
  useEffect(() => {
    onLayoutChange(layout);
  }, [layout, onLayoutChange]);

  if (!video) return null;
  return <App video={video} deps={deps} open={open} onOpenChange={setOpen} />;
}
