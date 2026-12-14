'use strict';
// Local build launcher. All commands are selected from this fixed allowlist.
const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {createInterface} = require('node:readline/promises');
const root = path.resolve(__dirname, '..');
const pkg = require('../package.json');
const windows = process.platform === 'win32';
const commands = {
  'build-demo': {label:'Собрать и открыть демо', script:'build', deps:['typescript','vite','shaka-player','p2p-media-loader-shaka'], output:'dist-vite/entry.mjs'},
  build: {label:'Сборка Shaka для публикации', script:'build', deps:['typescript','vite','shaka-player','p2p-media-loader-shaka'], output:'dist-vite/entry.mjs'},
  vite: {label:'Сборка Vite для публикации', script:'build:vite', deps:['typescript','vite','shaka-player','p2p-media-loader-shaka'], output:'dist-vite/entry.mjs'},
  'vite-shaka': {label:'Сборка Vite с Shaka', script:'build:vite:shaka', deps:['typescript','vite','shaka-player','p2p-media-loader-shaka'], output:'dist-vite/entry.mjs'},
  release: {label:'Проверка релиза (ESM + Vite + тесты)', script:'release:check', deps:['typescript','vite','shaka-player','p2p-media-loader-shaka'], output:'dist-vite/entry.mjs'},
  fast: {label:'Быстрые тесты', script:'test:fast', deps:['typescript']},
  test: {label:'Полная регрессия', script:'test', deps:['typescript']},
  types: {label:'Проверка TypeScript', script:'typecheck:all', deps:['typescript']},
  start: {label:'Запуск локального плеера', script:'start', deps:[], requires:'dist-vite/entry.mjs'},
  preview: {label:'Просмотр Vite-сборки', script:'preview:vite', deps:['vite'], requires:'dist-vite/entry.mjs'},
  audit: {label:'Аудит исходников', script:'audit:runtime', deps:['typescript']},
  clean: {label:'Очистка сгенерированных файлов', script:'clean', deps:[]},
  install: {label:'Установка зависимостей'},
  status: {label:'Состояние проекта'}
};
const menu = ['build-demo','build','start','test','types','install','clean','status'];
function supportedNode(version=process.versions.node) {
  const [major,minor] = version.split('.').map(Number);
  return major>22 || major===22 && minor>=12;
}
function dependency(name) {
  const wanted=pkg.devDependencies[name]??pkg.dependencies?.[name];
  let installed;
  try { installed=JSON.parse(fs.readFileSync(path.join(root,'node_modules',name,'package.json'),'utf8')).version; } catch {}
  return {name,wanted,installed,ok:installed===wanted};
}
function present(file) { return fs.existsSync(path.join(root,file)); }
function status() {
  console.log(`\nVenom Player ${pkg.version}\nПроект: ${root}\nNode.js: ${process.version} (${supportedNode()?'поддерживается':'требуется 22.12+'})`);
  for(const name of Object.keys({...pkg.devDependencies,...pkg.dependencies})) {
    const d=dependency(name);
    console.log(`${name}: ${d.installed||'не установлен'} / требуется ${d.wanted} ${d.ok?'[готов]':'[!] '}`);
  }
  for(const file of ['dist-vite/entry.mjs']) console.log(`${file}: ${present(file)?'готов':'отсутствует'}`);
  console.log('Логи: logs/\n');
}
function runNpm(args, label) {
  // No arbitrary arguments are accepted from the menu or CLI.
  const directory=path.join(root,'logs'); fs.mkdirSync(directory,{recursive:true});
  const stamp=new Date().toISOString().replace(/[:.]/g,'-');
  const file=path.join(directory,`${stamp}-${process.pid}-${label}.log`);
  const fd=fs.openSync(file,'wx');
  const started=Date.now();
  const write=data=>fs.writeSync(fd,data);
  console.log(`\n>>> npm ${args.join(' ')}\nЛог: ${file}\n`);
  write(`npm ${args.join(' ')}\nNode ${process.version}\n`);
  return new Promise(resolve=>{
    let child, spawnError;
    try {
      child=windows?spawn(process.env.ComSpec||'cmd.exe',['/d','/s','/c',`npm.cmd ${args.join(' ')}`],{cwd:root,stdio:['inherit','pipe','pipe'],windowsHide:true}):spawn('npm',args,{cwd:root,stdio:['inherit','pipe','pipe']});
    } catch(error) { write(String(error)); fs.closeSync(fd); console.error(error.message); return resolve(1); }
    child.stdout.on('data',data=>{write(data);process.stdout.write(data);});
    child.stderr.on('data',data=>{write(data);process.stderr.write(data);});
    child.on('error',error=>{spawnError=error;write(String(error));console.error(error.message);});
    child.on('close',(code,signal)=>{
      const result=spawnError?1:code??(signal?130:1);
      const summary=`\n${result===0?'УСПЕШНО':'ЗАВЕРШЕНО С ОШИБКОЙ'} | код ${result} | ${((Date.now()-started)/1000).toFixed(1)} сек.\n`;
      write(summary);fs.closeSync(fd);console.log(summary);console.log(`Лог: ${file}`);resolve(result);
    });
  });
}
function outputSummary() {
  const directory=path.join(root,'dist-vite');
  let files=0,bytes=0;
  function scan(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,item.name);if(item.isDirectory())scan(file);else if(item.isFile()){files++;bytes+=fs.statSync(file).size;}}}
  scan(directory);
  console.log(`\nСборка готова\nКаталог: ${directory}\nВходной файл: ${path.join(directory,'entry.mjs')}\nДемо: ${path.join(directory,'index.html')}\nФайлов: ${files} | ${(bytes/1048576).toFixed(2)} MiB\n`);
}
function openBrowser(url){
  if(process.env.VENOM_NO_OPEN==='1')return;
  const command=windows?'rundll32.exe':process.platform==='darwin'?'open':'xdg-open';
  const args=windows?['url.dll,FileProtocolHandler',url]:[url];
  const child=spawn(command,args,{stdio:'ignore',detached:true,windowsHide:true});
  child.on('error',()=>console.log('Откройте URL вручную.'));child.unref();
}
function launchDemo(){
  return new Promise(resolve=>{
    const child=spawn(process.execPath,[path.join(root,'serve.cjs')],{cwd:root,env:{...process.env,PORT:process.env.PORT||'0'},stdio:['ignore','pipe','inherit']});
    let buffer='',announced=false;
    const stop=()=>child.kill();
    process.once('SIGINT',stop);process.once('SIGTERM',stop);
    child.stdout.on('data',data=>{
      buffer+=data.toString();
      const address=buffer.match(/http:\/\/127\.0\.0\.1:\d+\//);
      if(address&&!announced){announced=true;const url=address[0]+'?theme=ruclassic';console.log(`Демо: ${url}\nCtrl+C — остановить сервер.\n`);openBrowser(url);}
    });
    child.on('error',error=>console.error(error.message));
    child.on('close',(code,signal)=>{process.removeListener('SIGINT',stop);process.removeListener('SIGTERM',stop);resolve(code??(signal==='SIGTERM'||signal==='SIGINT'?0:1));});
  });
}
async function execute(name, ask, yes=false) {
  if(name==='status'){status();return 0;}
  if(!Object.hasOwn(commands,name))return 2;
  if(!supportedNode()){console.error('Требуется Node.js 22.12 или новее.');return 1;}
  const cmd=commands[name];
  if(name==='install')return runNpm(['install','--no-audit','--no-fund'],'install');
  if(name==='clean'&&!yes){
    if(!ask||!/^y$|^yes$|^д$|^да$/i.test((await ask('Удалить результаты сборки и тестов? [y/N]: ')).trim())) {console.log('Очистка отменена.');return 2;}
  }
  if(cmd.requires&&!present(cmd.requires)) {console.error(`Нет ${cmd.requires}. Сначала выполните соответствующую сборку.`);return 1;}
  const missing=cmd.deps.filter(name=>!dependency(name).ok);
  if(missing.length){
    console.error(`Нужны локальные версии: ${missing.map(name=>`${name}@${dependency(name).wanted}`).join(', ')}`);
    if(!yes&&(!ask||!/^y$|^yes$|^д$|^да$/i.test((await ask('Установить зависимости сейчас? [y/N]: ')).trim()))){console.log('Выполните launcher install.');return 1;}
    const installed=await execute('install'); if(installed!==0)return installed;
    if(missing.some(name=>!dependency(name).ok)){console.error('Установленные версии не соответствуют package.json.');return 1;}
  }
  if(name==='start')return launchDemo();
  const result=await runNpm(['run',cmd.script],name);
  if(result===0&&cmd.output&&!present(cmd.output)){console.error(`Сборщик не создал ${cmd.output}`);return 1;}
  if(result===0&&cmd.output)outputSummary();
  if(result===0&&name==='build-demo')return launchDemo();
  return result;
}
async function main(args=process.argv.slice(2)) {
  if(args[0]==='--help'||args[0]==='help'){console.log(`node tools/launcher.cjs [${Object.keys(commands).join('|')}]\n--yes: разрешить установку недостающих зависимостей или очистку без подтверждения.`);return 0;}
  if(args.length){
    if(!Object.hasOwn(commands,args[0])||args.length>1&&!(args.length===2&&args[1]==='--yes'&&['build-demo','build','vite','vite-shaka','release','fast','test','types','audit','clean','preview'].includes(args[0]))){console.error('Неизвестная команда. Используйте --help.');return 2;}
    return execute(args[0],null,args[1]==='--yes');
  }
  if(!process.stdin.isTTY){console.error('Для неинтерактивного запуска укажите команду; --help для списка.');return 2;}
  // Do not keep a readline listener attached while npm owns the terminal.
  const ask=async q=>{const rl=createInterface({input:process.stdin,output:process.stdout});try{return await rl.question(q);}finally{rl.close();}};
  {
    status();
    for(;;){
      console.log('\n=== VENOM PLAYER | СБОРЩИК ===');
      menu.forEach((name,index)=>console.log(`${String(index+1).padStart(2)}. ${commands[name].label}`));
      console.log(' 0. Выход');
      const choice=(await ask('Выберите действие: ')).trim();
      if(choice==='0')return 0;
      const name=/^\d+$/.test(choice)?menu[Number(choice)-1]:undefined;
      if(!name){console.log('Неизвестный пункт.');continue;}
      try { await execute(name,ask); } catch(error) { console.error(`Ошибка: ${error.message}`); }
    }
  }
}
if(require.main===module)main().then(code=>{process.exitCode=code;}).catch(error=>{console.error(error);process.exitCode=1;});
module.exports={supportedNode,dependency,commands,execute,main};
