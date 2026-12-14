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
