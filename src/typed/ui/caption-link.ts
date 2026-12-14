export function syncCaptionStyleLink(panel:any):void {
  const menu=panel.dom.cc?.menu; if(!menu)return;
  menu.querySelector('.vp-caption-link')?.remove();
  if(!panel.dom.captionStyle)return;
  const button=menu.ownerDocument.createElement('button');button.type='button';button.className='vp-caption-link';button.textContent='Оформление субтитров';button.onclick=()=>{panel.showMenu();panel.dom.captionStyle?.head.click();};menu.appendChild(button);
}
