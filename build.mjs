for(const name of ['obsidian','vscode']){
 const result=await Bun.build({entrypoints:['./'+name+'/source.js'],target:'node',format:'cjs',external:['electron','obsidian','vscode']})
 if(!result.success)throw new AggregateError(result.logs)
 await Bun.write(name+'/main.js',result.outputs[0])
}
