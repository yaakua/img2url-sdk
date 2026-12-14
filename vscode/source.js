import * as vscode from 'vscode'
import {upload} from '../index.js'
export function activate(context){
 context.subscriptions.push(vscode.commands.registerCommand('img2url.insert',async()=>{
 const editor=vscode.window.activeTextEditor
 if(!editor)return vscode.window.showWarningMessage('Open a document first.')
 const files=await vscode.window.showOpenDialog({canSelectMany:false,filters:{Images:['png','webp','jpg','jpeg','gif','avif']},openLabel:'Upload publicly to img2url.net'})
 if(!files?.length)return
 try{
 const {url}=await upload(files[0].fsPath)
 if(!await editor.edit(builder=>builder.insert(editor.selection.active,'![](<'+url+'>)')))throw Error('Could not insert link')
 }catch(e){vscode.window.showErrorMessage(e.message)}
 }))
}
