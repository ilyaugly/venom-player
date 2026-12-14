// Inventory only: does not execute player modules or classify object literals as factories.
const fs = require('node:fs');
const path = require('node:path');
const ts = require('./typescript.cjs');
const root = path.resolve(__dirname,'..');
const rows = require('../src/standalone/dash-entry-modules/modules.json');
const graph = require('./current-graph.json');
const entryOrder = require('../src/standalone/independent-runtime/entry-order.json');
const relative = file => path.relative(root,file).split(path.sep).join('/');
const sources = new Map();
function add(file, scope, key) {
  const existing = sources.get(file);
  if (existing) { existing.keys.push(key); return; }
  sources.set(file,{source:relative(file),scope,keys:[key]});
}
for(const row of rows) add(graph.overrides[row.key] ? path.join(root,'src/standalone/current',graph.overrides[row.key]) : path.resolve(root,'src/standalone/dash-entry-modules',row.source),'outer',row.key);
for(const name of graph.typedSources) add(path.join(root,'src/typed',name),'typed',name);
for(const name of ['module-exports.mts','independent-runtime/module-context.mts','independent-runtime/entry.mts','independent-runtime/groups.mts','independent-runtime/group-path.mts']) add(path.join(root,'src/standalone',name),'runtime',name);
const candidates=[];
for(const [file,info] of sources){
  const tree=ts.createSourceFile(file,fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true,/\.m?ts$/.test(file)?ts.ScriptKind.TS:ts.ScriptKind.JS);
  if(tree.parseDiagnostics.length)throw Error('Parse error '+info.source);
  function visit(node){
    if(ts.isObjectLiteralExpression(node)&&node.properties.length>=3&&node.properties.every(p=>ts.isPropertyAssignment(p)&&(ts.isFunctionExpression(p.initializer)||ts.isArrowFunction(p.initializer)))){
      candidates.push({...info,line:tree.getLineAndCharacterOfPosition(node.getStart(tree)).line+1,properties:node.properties.map(p=>p.name.getText(tree))});
    }
    ts.forEachChild(node,visit);
  }
  visit(tree);
}
const lazy = rows.filter(r=>r.initialization==='lazy-context').map(r=>({key:r.key,group:r.group,export:r.export,source:relative(graph.overrides[r.key]?path.join(root,'src/standalone/current',graph.overrides[r.key]):path.resolve(root,'src/standalone/dash-entry-modules',r.source)),entry:entryOrder.includes(r.key)}));
const countBy=(items,field)=>items.reduce((acc,item)=>(acc[item[field]]=(acc[item[field]]||0)+1,acc),{});
const report={version:require('../package.json').version,scope:'Active source inputs selected by current graph; excludes historical/reference sources and generated copies. Candidates are a syntactic heuristic, not unresolved factories.',compiler:ts.version,outerRecords:rows.length,sourceFiles:sources.size,sourceScopes:countBy([...sources.values()],'scope'),sourceLanguages:{typescript:[...sources.keys()].filter(f=>/\.m?ts$/.test(f)).length,javascript:[...sources.keys()].filter(f=>/\.m?js$/.test(f)).length},sourceDirectories:countBy([...sources.values()].map(item=>({directory:path.posix.dirname(item.source)})),'directory'),lazyInitializers:{total:lazy.length,entry:lazy.filter(x=>x.entry).length,other:lazy.filter(x=>!x.entry).length,byGroup:countBy(lazy,'group'),records:lazy},functionObjects:{criterion:'Object literal with at least three properties, all property assignments whose values are function expressions or arrow functions; excludes methods, mixed objects, serialized strings and generated worker copies.',total:candidates.length,byScope:countBy(candidates,'scope'),records:candidates},limitations:['No claim that static candidates represent factories or dead code.','The active graph no longer contains HLS worker serialization; compatibility caches are not classified as engines.']};
if(require.main===module) console.log(JSON.stringify(report,null,2));
module.exports=report;
