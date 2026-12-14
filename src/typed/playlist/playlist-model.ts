export interface Episode {
  id?: string | number;
  season?: number;
  episode?: number | string;
  blocked?: boolean;
  [field: string]: unknown;
}
export interface Season {
  season: number;
  episodes?: Episode[];
  blocked?: boolean;
  [field: string]: unknown;
}
export interface PlaylistOptions { current: Episode; seasons?: Season[]; }
/** Preserves upstream mutations, sparse season indexing and adjacency semantics. */
export class PlaylistModel {
  private _seasons: Season[];
  constructor(options: PlaylistOptions) {
    const current = options.current, seasons = options.seasons;
    this._seasons = [];
    if (Array.isArray(seasons)) {
      if (current.season == null && current.id != null) {
        current.season = seasons.find(season => season.episodes?.some(episode => episode.id === current.id))?.season;
      }
      for (const season of seasons) {
        season.episodes?.forEach(episode => {
          episode.season = season.season;
          if (season.blocked) episode.blocked = true;
        });
        this._seasons[season.season] = season;
      }
    }
  }
  getSeasons(): Season[] { return this._seasons.filter(Boolean); }
  getEpisodes(season?: number): Episode[] { return this._seasons[season as number]?.episodes || []; }
  getNextPrevEpisodes(current: Episode): (Episode | undefined)[] {
    const season = current.season as number, episodeNumber = current.episode;
    const episodes = this.getEpisodes(season);
    if (!episodes.length) return [];
    const index = episodes.findIndex(episode => episode.episode === episodeNumber);
    const next = index + 1 < episodes.length ? episodes[index + 1] : this.getEpisodes(season + 1)[0];
    let previous: Episode | undefined;
    if (index - 1 >= 0) previous = episodes[index - 1];
    else { const previousSeason = this.getEpisodes(season - 1); previous = previousSeason[previousSeason.length - 1]; }
    return [next, previous];
  }
}
// Equivalent to the previous Babel createClass call for the ES5 constructor.
Object.defineProperty(PlaylistModel, 'prototype', { writable: false });
