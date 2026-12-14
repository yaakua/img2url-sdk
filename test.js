import test from 'node:test'
import assert from 'node:assert/strict'
import {uploadBytes,appendToNotion} from './index.js'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
test('multipart upload and Notion embed',async t=>{
 const url='https://example.org/image.png'
 t.mock.method(globalThis,'fetch',async(endpoint,init)=>{
 assert.equal(init.redirect,'error')
 if(init.method==='PATCH'){
 assert.equal(JSON.parse(init.body).children[0].image.external.url,url)
 return Response.json({})
 }
 assert.equal(endpoint,'https://img2url.net/v1/uploads')
 assert.equal(init.body.get('file').type,'image/png')
 assert.equal(init.headers['Idempotency-Key'],'test')
 return Response.json({status:'ready',snippets:{directUrl:url}})
 })
 const image=await uploadBytes(Buffer.of(1),'png',{key:'mock',operationKey:'test'})
 assert.equal(image.url,url)
 await appendToNotion('a'.repeat(32),url,'mock')
})
test('pending uploads never return a link',async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json({status:'review'}))
 await assert.rejects(uploadBytes(Buffer.of(1),'png',{key:'mock'}),/not ready/)
})
test('MCP stdio handshake and tools',async()=>{
 const client=new Client({name:'smoke',version:'1'})
 try{
 await client.connect(new StdioClientTransport({command:process.execPath,args:['mcp/server.js']}))
 assert.deepEqual((await client.listTools()).tools.map(t=>t.name),['upload_image'])
 }finally{await client.close()}
})

import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {EventEmitter} from 'node:events'
import {createRequire} from 'node:module'
const localRequire=createRequire(import.meta.url)
function bundle(name, mocks, globals={}){
 const module={exports:{}}
 vm.runInNewContext(readFileSync(name+'/main.js','utf8'),{
  module,require:id=>mocks[id]??localRequire(id),process:{env:{IMG2URL_KEY:'mock'}},
  crypto,FormData,Blob,Buffer,URL,AbortSignal,Response,...globals
 })
 return module.exports
}
test('VS Code command inserts the returned image into the selected editor',async()=>{
 let run,markdown
 const editor={selection:{active:1},edit:fn=>{fn({insert:(_,s)=>markdown=s});return true}}
 const vscode={commands:{registerCommand:(_,cb)=>{run=cb}},window:{
  activeTextEditor:editor,showOpenDialog:()=>[{fsPath:'sample.png'}]}}
 const plugin=bundle('vscode',{vscode,'node:fs/promises':{readFile:async()=>Buffer.of(1)}},{
  fetch:async()=>Response.json({status:'ready',snippets:{directUrl:'https://example.org/i/test'}})})
 plugin.activate({subscriptions:[]})
 await run()
 assert.equal(markdown,'![](<https://example.org/i/test>)')
})
test('Obsidian uploads through Node HTTPS and inserts Markdown',async()=>{
 let run,markdown,options,endpoint
 const input={click(){},files:[new File(['sample'],'sample.png')]}
 const https={request:(url,init,callback)=>{
  endpoint=url;options=init
  const req=new EventEmitter()
  req.end=body=>{
   assert.match(body.toString(),/name="file"/)
   const res=Object.assign(new EventEmitter(),{setEncoding(){},statusCode:200})
   callback(res)
   res.emit('data',JSON.stringify({status:'ready',snippets:{directUrl:'https://example.org/i/test'}}))
   res.emit('end')
  }
  return req
 }}
 const Plugin=bundle('obsidian',{'node:https':https,obsidian:{Plugin:class{
   addCommand(command){run=command.editorCallback}
 }}},{document:{createElement:()=>input}})
 new Plugin().onload()
 run({replaceSelection:s=>markdown=s},{file:{}})
 await input.onchange()
 assert.equal(endpoint,'https://img2url.net/v1/uploads')
 assert.equal(options.headers.Authorization,'Bearer mock')
 assert.equal(markdown,'![](<https://example.org/i/test>)')
})
test('Chrome and Edge queue only after explicit action, without clicking publish',async()=>{
 const button={},tab={id:4,url:'https://img2url.net/',status:'complete'}
 let opened=false,activated=false,changed=false
 const input={closest:()=>null,parentElement:{querySelector:()=>true},dispatchEvent:e=>changed=e.type}
 const chrome={tabs:{captureVisibleTab:async()=>'data:image/png;base64,AQ==',
 create:async()=>{opened=true;return tab},get:async()=>tab,update:()=>activated=true},
 scripting:{executeScript:async({func,args})=>[{result:await func(...args)}]}}
 vm.runInNewContext(readFileSync('chrome/popup.js','utf8'),{
  chrome,fetch,Event,File,location:new URL(tab.url),DataTransfer:class{
   files=[];items={add:file=>this.files.push(file)}
  },document:{querySelector:s=>s==='button'?button:s.includes('input')?input:{}}
 })
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(opened,false)
 await button.onclick()
 assert.equal(changed,'change')
 assert.equal(input.files[0].name,'screenshot.png')
 assert.equal(activated,true)
})
