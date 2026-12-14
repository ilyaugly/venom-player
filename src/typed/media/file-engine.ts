/** Direct-file HTML5 adapter; preserves the legacy quality switch behavior. */
export interface FileMedia { src: string; currentTime: number; paused: boolean; play(): unknown; }
export type FileSources = Record<string, string>;
export interface FileEngineHost { video: FileMedia; events: { QUALITY_CHANGING: string }; emit(event: string): unknown; }
export interface FileSelection { src: string; list: string[]; active: string; }
export interface FileQuality { list: string[]; active: string; change(quality: string): void; }
export function initFile(host: FileEngineHost, sources: FileSources = {}, requested: unknown, select: (sources: FileSources, requested: unknown) => FileSelection): FileQuality {
  const {src, list, active} = select(sources, requested);
  host.video.src = src;
  return {list, active, change: function (quality) {
    host.emit(host.events.QUALITY_CHANGING);
    const video = host.video, position = video.currentTime, paused = video.paused;
    host.video.src = sources[quality];
    host.video.currentTime = position;
    if (!paused) host.video.play();
  }};
}
