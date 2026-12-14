// No view is constructed when the feature is not in the build.
export function createVolumeSliderClass(..._args:unknown[]) {return class {constructor(){throw Error('Volume UI excluded');}};}
export function createVolumeDisplayClass(..._args:unknown[]) {return class {constructor(){throw Error('Volume UI excluded');}};}
