import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {randomUUID} from 'node:crypto'
const types={png:'png',jpg:'jpeg',jpeg:'jpeg',webp:'webp',avif:'avif',gif:'gif'}
async function request(url,token,init={}){
 if(!token)throw Error('Missing API token')
 const res=await fetch(url,{...init,redirect:'error',signal:AbortSignal.timeout(90000),headers:{...init.headers,Authorization:'Bearer '+token}})
 if(!res.ok)throw Error('HTTP '+res.status+' from '+new URL(url).hostname)
 return res.json()
}
export async function upload(file,{key=process.env.IMG2URL_KEY,operationKey=randomUUID()}={}){
 const type=types[extname(file).slice(1).toLowerCase()]
 if(!type||typeof type!=='string')throw Error('Choose PNG, JPEG, WebP, GIF or AVIF')
 return uploadBytes(await readFile(file),type,{key,operationKey})
}
export async function uploadBytes(bytes,type,{key=process.env.IMG2URL_KEY,operationKey=randomUUID()}={}){
 if(!Object.values(types).includes(type))throw Error('Unsupported format')
 const data=new FormData()
 data.set('file',new Blob([bytes],{type:'image/'+type}),'image.'+type)
 const result=await request('https://img2url.net/v1/uploads',key,{method:'POST',headers:{'Idempotency-Key':operationKey},body:data})
 return readyImage(result)
}
export function readyImage(result){
 if(result.status!=='ready'||!result.snippets?.directUrl)throw Error('Image not ready: '+String(result.status))
 const url=new URL(result.snippets.directUrl)
 if(url.protocol!=='https:')throw Error('Invalid image URL')
 return {url:url.href,publicId:result.publicId,revision:result.revision}
}
export async function appendToNotion(page,url,token=process.env.NOTION_TOKEN){
 if(!/^(?:[a-f0-9]{32}|[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/i.test(page)||new URL(url).protocol!=='https:')throw Error('Invalid Notion page or image URL')
 return request('https://api.notion.com/v1/blocks/'+page+'/children',token,{method:'PATCH',headers:{'Notion-Version':'2026-12-01','Content-Type':'application/json'},body:JSON.stringify({children:[{object:'block',type:'image',image:{type:'external',external:{url}}}]})})
}
