/** Existing sound control state and preference persistence. */
interface VolumeDisplay {
  saveSettings: boolean;
  muted: boolean;
  tooltip: {innerText: string};
  button: Pick<HTMLElement, 'classList'>;
  slider: {update(value: number): unknown};
}
interface VolumeSettings {setVolume(value: number): unknown; set(key: string, value: boolean): unknown}
export function updateVolume(host: VolumeDisplay, muted: boolean, volume: number, settings: VolumeSettings,
  labels: {unMute: string; mute: string}, icons: {volumeOff: unknown; volumeOn: unknown}, mutedClass: string,
  renderIcon: (button: VolumeDisplay['button'], icon: unknown) => unknown): void {
  if (host.saveSettings) {
    settings.setVolume(volume);
    if (muted !== host.muted) settings.set('.muted', muted);
  }
  host.muted = muted;
  const silent = muted || volume === 0;
  host.tooltip.innerText = silent ? labels.unMute : labels.mute;
  const icon = silent ? icons.volumeOff : icons.volumeOn;
  renderIcon(host.button, icon);
  host.button.classList.toggle(mutedClass, silent);
  host.slider.update(volume);
}
