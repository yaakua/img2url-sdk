import {Plugin,Notice} from 'obsidian'
import {readyImage} from '../index.js'
import {sendImage} from './transport.js'

module.exports=class extends Plugin{
 onload(){
 this.addCommand({id:'insert-image',name:'Upload a public image and insert Markdown',editorCallback:(editor,view)=>{
 const picker=document.createElement('input')
 picker.type='file'
 picker.accept='.png,.jpeg,.jpg,.gif,.avif,.webp'
 const target=view.file
 picker.onchange=async()=>{
 const file=picker.files?.[0]
 if(!file)return
 try{
 const format=file.name.split('.').pop().toLowerCase().replace(/^jpg$/, 'jpeg')
 if(!['png','jpeg','webp','gif','avif'].includes(format))throw Error('Unsupported format')
 const {url}=readyImage(await sendImage(await file.arrayBuffer(),format,process.env.IMG2URL_KEY,crypto.randomUUID()))
 if(view.file!==target){new Notice('Note changed. Uploaded link: '+url,15000);return}
 editor.replaceSelection('![](<'+url+'>)')
 }catch(e){new Notice(e.message)}
 }
 picker.click()
 }})
 }
}
