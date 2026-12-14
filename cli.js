#!/usr/bin/env node
import {upload,appendToNotion} from './index.js'
const [file,flag,id]=process.argv.slice(2)
if(file==="--mcp"){await import("./mcp/server.js")}else try{
 if(!file||file.startsWith('-')||flag&&flag!=='--notion'||flag&&(!id||!process.env.NOTION_TOKEN))throw Error('Usage: img2url-net photo.png [--notion PAGE_ID] (requires IMG2URL_KEY and, for Notion, NOTION_TOKEN)')
 const {url}=await upload(file)
 console.log(url)
 if(flag)await appendToNotion(id,url)
}catch(e){console.error(e.message);process.exitCode=1}
