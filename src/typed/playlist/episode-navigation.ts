export {createRuclassicEpisodeButton,mountEpisodeNavigation} from './episode-navigation-ui';
export function flatNeighbours<T extends {id?:unknown}>(items:readonly T[],current:T):[T|undefined,T|undefined] {
  const index=items.findIndex(item=>item.id===current.id);return [items[index+1],items[index-1]];
}
