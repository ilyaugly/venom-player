/** Adapter for the original asynchronous theme factory and style lifecycle. */
interface ThemeStyles { use(): unknown; unuse(): unknown }
interface ThemeModule { version: unknown; icons: unknown; layout: unknown; controls: unknown; styles: ThemeStyles }
type ThemeError = 'themeWrongVersion'|'themeLoadFailed';
export function loadTheme(requested: unknown, normalized: string, load: (path: string)=>Promise<ThemeModule>, getVersion: ()=>unknown, messages: Record<ThemeError,string>, setIcons: (value: unknown)=>void, setControls: (value: unknown)=>void, getStyles: ()=>ThemeStyles|undefined|null, setStyles: (styles: ThemeStyles)=>void): Promise<{name: unknown;layout: unknown;styles: ThemeStyles}> {
  const error = (name: ThemeError) => Object.assign(new Error(messages[name]), {name});
  return load('./theme-' + normalized).then(theme => {
    const {version, icons, layout, controls, styles} = theme;
    if (getVersion() !== version) throw error('themeWrongVersion');
    setIcons(icons); setControls(controls); const previous = getStyles();
    if (previous != null) previous.unuse();
    setStyles(styles); styles.use(); return {name: requested, layout, styles};
  }, () => { throw error('themeLoadFailed'); });
}

/** Install one existing CSS module in the same order as the legacy singleton loader.
 * Both getter calls are intentional: installation may affect the module's locals.
 * Each installation receives fresh options and missing locals receive a fresh object.
 */
export interface SingletonStyleOptions {
  injectType: 'singletonStyleTag';
  insert: 'head';
  singleton: true;
}
export function installSingletonStyle<T extends { locals?: Record<string, string> }>(
  getInstaller: () => (style: T, options: SingletonStyleOptions) => unknown,
  getStyle: () => T
): Record<string, string> {
  getInstaller()(getStyle(), { injectType: 'singletonStyleTag', insert: 'head', singleton: true });
  return getStyle().locals || {};
}
