#!/usr/bin/env node
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js'
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js'
import {z} from 'zod'
import {uploadBytes} from '../index.js'
const server=new McpServer({name:'img2url-net',version:'0.1.0'})
server.registerTool('upload_image',{
 description:'Publish an image to img2url.net. Anyone with the URL can view it. Obtain user consent before uploading.',
 inputSchema:{imageBase64:z.string().min(4).max(13333336).base64(),format:z.enum(['png','jpeg','webp','avif','gif']),operationKey:z.string().min(1).max(128)},
 annotations:{readOnlyHint:false,destructiveHint:false,openWorldHint:true,idempotentHint:true}
},async({imageBase64,format,operationKey})=>{
 const bytes=Buffer.from(imageBase64,'base64')
 if(bytes.length>10000000)throw Error('Image exceeds 10 MB')
 const result=await uploadBytes(bytes,format,{operationKey})
 return {content:[{type:'text',text:JSON.stringify(result)}]}
})
await server.connect(new StdioServerTransport())
