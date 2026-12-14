// Preserve context-local class/function identity without maintaining a second TS implementation.
// This source-level transform is deliberately limited to the three audited declarations.
const scopes = new Map([
  ['state/reactive-value.ts', ['createReactiveValue', 'createReactiveValueForContext', 'function']],
  ['playlist/playlist-model.ts', ['PlaylistModel', 'createPlaylistModelClass', 'class']],
  ['plugins/registry.ts', ['PluginRegistry', 'createPluginRegistryClass', 'class']]
]);
function transformTypedSource(name, text, ts) {
  const scope = scopes.get(name);
  if (!scope) return text;
  const [binding, factory, kind] = scope;
  const ast = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true);
  if (ast.parseDiagnostics.length) throw Error('Invalid scoped TypeScript: '+name);
  const declarations = [], body = [];
  let found = false;
  for (const statement of ast.statements) {
    if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) {
      declarations.push(statement.getFullText(ast));
      continue;
    }
    if ((kind === 'class' ? ts.isClassDeclaration(statement) : ts.isFunctionDeclaration(statement)) && statement.name?.text === binding && !found) {
      const modifiers = statement.modifiers || [];
      if (modifiers.length !== 1 || modifiers[0].kind !== ts.SyntaxKind.ExportKeyword) throw Error('Unexpected modifiers: '+name);
      body.push(text.slice(statement.getFullStart(), modifiers[0].getStart(ast)) + text.slice(modifiers[0].end, statement.end));
      found = true;
      continue;
    }
    // PlaylistModel's original prototype descriptor belongs to the freshly created constructor.
    if (name === 'playlist/playlist-model.ts' && found && ts.isExpressionStatement(statement) && statement.getText(ast) === "Object.defineProperty(PlaylistModel, 'prototype', { writable: false });") {
      body.push(statement.getFullText(ast));
      continue;
    }
    throw Error('Unreviewed scoped declaration: '+name+' '+statement.getText(ast).slice(0,100));
  }
  if (!found) throw Error('Missing scoped declaration: '+name);
  return declarations.join('\n')+'\nexport function '+factory+'() {\n'+body.join('\n')+'\nreturn '+binding+';\n}\n';
}
module.exports={transformTypedSource,scopes};
