export function createPlaylistLifecycle(_layout:unknown,selection:any,_create:unknown,PlaylistModel:new (selection:any)=>any){
  const model=selection.seasons?new PlaylistModel(selection):undefined;
  return {hide:()=>false,getNextPrevEpisodes:(episode:any)=>model?.getNextPrevEpisodes(episode)??[]};
}
