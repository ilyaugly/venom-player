/** Native settings row registration, including the existing built-in extensions. */
export function registerSettingRow(panel:any,key:string,row:any,before?:HTMLElement):()=>void {
  const dom=panel.dom;
  if(dom[key])throw Error('Duplicate settings row: '+key);
  const target=dom.el;
  target.insertBefore(row.el,before?.parentNode===target?before:dom.about?.el||null);
  dom[key]=row;
  if(panel.activeSubMenu)row.head?.classList?.add('hidden_1uh');
  let removed=false;
  return ()=>{
    if(removed)return;removed=true;
    if(dom[key]!==row)return;
    if(panel.activeSubMenu===row.menu)panel.showMenu();
    delete dom[key];row.el.remove?.();
  };
}
