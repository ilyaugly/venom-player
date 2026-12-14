const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const ts = require('./typescript.cjs');
const source = path.join(root,'src/standalone/dash-entry-modules');
const runtime = path.join(root,'src/standalone/independent-runtime');
const readJSON = p => JSON.parse(fs.readFileSync(p,'utf8'));
const manifest = readJSON(path.join(source,'modules.json'));
const order = readJSON(path.join(runtime,'entry-order.json'));
const chunkIds = readJSON(path.join(runtime,'chunks.json'));
const target = path.join(root,'dist-independent-modules');
function relative(from,to) { const result=path.relative(path.dirname(from),to).split(path.sep).join('/');return result.startsWith('.')?result:'./'+result; }
// The ad-entry region probes and the historical baseline use stable source markers.
// Erase only type syntax in the entry, preserving its original layout. Verify the
// result against the standard TypeScript ESNext emitter, ignoring comments.
function emitTypedEntry(src, text) {
  const ast=ts.createSourceFile(src,text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS), edits=[];
  if(ast.parseDiagnostics.length)throw Error('Invalid typed entry '+src);
  function erase(start,end){edits.push({start,end});}
  function visit(n){
    if(ts.isFunctionDeclaration(n)&&n.modifiers?.some(m=>m.kind===ts.SyntaxKind.DeclareKeyword)){erase(n.getStart(ast),n.end+(text[n.end]==='\n'?1:0));return;}
    if(ts.isAsExpression(n)||ts.isNonNullExpression(n)){erase(n.expression.end,n.end);visit(n.expression);return;}
    if(ts.isParameter(n)&&n.name.getText(ast)==='this'){
      if(n.parent.parameters.length!==1)throw Error('Unsupported this parameter layout');
      erase(n.getStart(ast),n.end);return;
    }
    if(n.type&&ts.isTypeNode(n.type)){
      const colon=n.getChildren(ast).find(x=>x.kind===ts.SyntaxKind.ColonToken);
      if(!colon)throw Error('Unsupported entry type annotation');
      erase(colon.getStart(ast),n.type.end);
    }
    if(n.typeArguments?.length){
      const children=n.getChildren(ast),left=children.find(x=>x.kind===ts.SyntaxKind.LessThanToken),right=children.find(x=>x.kind===ts.SyntaxKind.GreaterThanToken);
      if(!left||!right)throw Error('Unsupported entry type arguments');
      erase(left.getStart(ast),right.end);
    }
    ts.forEachChild(n,child=>{if(!ts.isTypeNode(child))visit(child);});
  }
  visit(ast);let code=text;
  for(const e of edits.sort((a,b)=>b.start-a.start))code=code.slice(0,e.start)+code.slice(e.end);
  const compiled=ts.transpileModule(text,{fileName:src,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ESNext,module:ts.ModuleKind.ESNext,strict:true}});
  if(compiled.diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error))throw Error('Typed entry compilation failed '+src);
  const parse=code=>ts.createSourceFile('entry.mjs',code,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
  const shape=(node,tree)=>{const children=node.getChildren(tree);return children.length?[node.kind,...children.map(child=>shape(child,tree))]:[node.kind,node.getText(tree)];};
  const parsed=parse(code), expected=parse(compiled.outputText);
  if(parsed.parseDiagnostics.length||JSON.stringify(shape(parsed,parsed))!==JSON.stringify(shape(expected,expected)))throw Error('Typed entry emission differs from TypeScript compiler '+src);
  return code;
}
function emitTypedModule(src, input) {
  const result=ts.transpileModule(input,{fileName:src,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ESNext,module:ts.ModuleKind.ESNext,strict:true}});
  if(result.diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error))throw Error('Typed module compilation failed '+src);
  return result.outputText;
}
function link(out=target,{bundled=false,overrides=new Map(),typedSources=[],transformTypedSource=(_name,text)=>text,transformModuleSource=(_row,text)=>text}={}) {
  const paths = new Map(), keys = new Map();
  const file = row => path.join(out,'factories',row.group,row.file);
  for(const row of manifest) {
    const p=path.resolve(source,row.source); const list=paths.get(p)||[]; list.push(row);paths.set(p,list);
    if(keys.has(row.key)&&!row.key.startsWith('shared/')) throw Error('Duplicate key '+row.key);
    keys.set(row.key,row);
  }
  if(manifest.length!==217||paths.size!==215) throw Error('Unexpected Shaka-only graph');
  const groups=Object.keys(chunkIds).sort();
  fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
  const typedPaths=new Map();
  for(const name of typedSources){
    const src=path.resolve(root,'src/typed',name);
    const dest=path.join(out,'typed',name.replace(/\.ts$/,'.mjs'));
    if(typedPaths.has(src))throw Error('Duplicate typed source '+name);
    const compiled=ts.transpileModule(transformTypedSource(name,fs.readFileSync(src,'utf8'),ts),{fileName:src,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES5,module:ts.ModuleKind.ESNext,strict:true}});
    if(compiled.diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error))throw Error('Typed compilation failed '+name);
    const ast=ts.createSourceFile(dest,compiled.outputText,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
    const edits=[];
    for(const node of ast.statements){
      if(!ts.isImportDeclaration(node)&&!(ts.isExportDeclaration(node)&&node.moduleSpecifier))continue;
      const spec=node.moduleSpecifier;
      if(!ts.isStringLiteral(spec)||!spec.text.startsWith('.'))throw Error('Unexpected typed dependency '+name);
      const base=path.resolve(path.dirname(src),spec.text);
      const dependency=typedSources.find(item=>path.resolve(root,'src/typed',item)===(base.endsWith('.ts')?base:base.endsWith('.js')?base.slice(0,-3)+'.ts':base+'.ts'));
      if(!dependency)throw Error('Unresolved typed dependency '+name+': '+spec.text);
      edits.push({start:spec.getStart(ast),end:spec.end,value:JSON.stringify(relative(dest,path.join(out,'typed',dependency.replace(/\.ts$/,'.mjs'))))});
    }
    let output=compiled.outputText;
    for(const edit of edits.reverse())output=output.slice(0,edit.start)+edit.value+output.slice(edit.end);
    fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,output);
    typedPaths.set(src,dest);
  }
  let imports=0,dynamicImports=0;
  for(const row of manifest) {
    const src=overrides.get(row.key)||path.resolve(source,row.source),dest=file(row),input=fs.readFileSync(src,'utf8'),code=transformModuleSource(row,(src.endsWith('getAdPlayer.mts')||src.endsWith('/getHls.mts')||src.endsWith('\\getHls.mts'))?emitTypedEntry(src,input):src.endsWith('.mts')?emitTypedModule(src,input):input);
    const ast=ts.createSourceFile(src,code,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS), edits=[];
    if(ast.parseDiagnostics.length)throw Error('Parse error '+src);
    function resolve(spec,dynamic) {
      if(!ts.isStringLiteral(spec)||!spec.text.startsWith('.'))throw Error('Unsupported module specifier '+src);
      const dependency=path.resolve(path.dirname(src),spec.text);let candidates=paths.get(dependency)|| (dependency.endsWith('.mjs')?paths.get(dependency.slice(0,-4)+'.mts'):undefined)||[];let to;
      if(typedPaths.has(dependency))to=typedPaths.get(dependency);
      else if(dependency===path.join(root,'src/standalone/module-exports.mts'))to=path.join(out,'module-exports.mjs');
      else {if(candidates.length>1)candidates=candidates.filter(r=>r.group===row.group);if(candidates.length!==1)throw Error('Unresolved import '+src+': '+spec.text);to=file(candidates[0]);}
      edits.push({start:spec.getStart(ast),end:spec.end,value:JSON.stringify(relative(dest,to))});if(dynamic)dynamicImports++;else imports++;
    }
    function visit(n) {
      if(ts.isImportDeclaration(n)||ts.isExportDeclaration(n)&&n.moduleSpecifier)resolve(n.moduleSpecifier,false);
      if(ts.isCallExpression(n)&&n.expression.kind===ts.SyntaxKind.ImportKeyword) {if(n.arguments.length!==1)throw Error('Unexpected dynamic import '+src);resolve(n.arguments[0],true);}
      ts.forEachChild(n,visit);
    }
    visit(ast);let result=code;for(const e of edits.sort((a,b)=>b.start-a.start))result=result.slice(0,e.start)+e.value+result.slice(e.end);
    fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,result);
  }
  const context=fs.readFileSync(path.join(runtime,'module-context.mts'),'utf8');
  const compiled=ts.transpileModule(context,{fileName:'module-context.mts',compilerOptions:{target:ts.ScriptTarget.ESNext,module:ts.ModuleKind.ESNext}}).outputText;
  fs.writeFileSync(path.join(out,'module-context.mjs'),compiled);
  const exportHelpers = path.join(root,'src/standalone/module-exports.mts');
  const helperSource = ts.transpileModule(fs.readFileSync(exportHelpers,'utf8'),{fileName:exportHelpers,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ESNext,module:ts.ModuleKind.ESNext,strict:true}});
  if(helperSource.diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error))throw Error('Export helper compilation failed');
  fs.writeFileSync(path.join(out,'module-exports.mjs'),helperSource.outputText);
  fs.writeFileSync(path.join(out,'module-metadata.mjs'),'export const moduleIds='+JSON.stringify(Object.fromEntries(manifest.map(r=>[r.key,Number(r.id)])))+';\nexport const chunkIds='+JSON.stringify(chunkIds)+';\n');
  // Compatibility markers keep the old remote publicPath validation contract. No local factory registry is consulted.
  for(const group of groups){const folder=path.join(out,'factories',group);fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(path.join(folder,'index.mjs'),'export default {};\n');}
  const loaderCode=`const loaders={\n${groups.map(g=>`  ${JSON.stringify(g)}:()=>import(${JSON.stringify('./factories/'+g+'/index.mjs')})`).join(',\n')}\n};\n`;
  // Static import paths are graph data; runtime behavior lives in checked MTS sources.
  function compileRuntime(name){
    const src=path.join(runtime,name), result=ts.transpileModule(fs.readFileSync(src,'utf8'),{fileName:src,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ESNext,module:ts.ModuleKind.ESNext,strict:true}});
    if(result.diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error))throw Error('Runtime compilation failed '+name);
    return result.outputText;
  }
  const groupBinding=bundled?'const loadGroupModule=(name, publicPath)=>loaders[name]();\n':compileRuntime('group-path.mts');
  fs.writeFileSync(path.join(out,'groups.mjs'),loaderCode+groupBinding+compileRuntime('groups.mts'));
  const entries=order.map(key=>{const row=keys.get(key);if(!row||row.initialization!=='lazy-context')throw Error('Invalid entry '+key);return row;});
  if(entries.at(-1)?.key!=='player/public-api')throw Error('Unexpected public API initializer');
  const entryImports=entries.map((r,i)=>`import { ${r.export} as initialize${i} } from ${JSON.stringify(relative(path.join(out,'entry.mjs'),file(r)))};`).join('\n')+`\nimport {createModuleContext} from './module-context.mjs';\nimport {preloadGroup} from './groups.mjs';\nimport {chunkIds} from './module-metadata.mjs';\n`;
  const initializeEntry='function initializeEntry(context){\n'+entries.map((r,i)=>`  ${i===entries.length-1?'return ':''}initialize${i}(context);`).join('\n')+'\n}\n';
  fs.writeFileSync(path.join(out,'entry.mjs'),entryImports+initializeEntry+compileRuntime('entry.mts'));
  if(!bundled)fs.copyFileSync(path.join(root,'demo/index.html'),path.join(out,'index.html'));
  return {outerRecords:manifest.length,uniqueMappedSources:paths.size,staticImports:imports,dynamicImports,entryInitializers:entries.length,compatibilityMarkers:groups.length};
}
module.exports={link};
