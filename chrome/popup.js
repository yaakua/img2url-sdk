const button=document.querySelector('button')
function error(){document.querySelector('p').textContent='Unable to capture or copy. Try a regular web page and allow clipboard access.'}
chrome.tabs.captureVisibleTab({format:'png'}).then(data=>{
 document.querySelector('img').src=data
 button.disabled=false
 button.onclick=async()=>{
 try{
 const blob=await (await fetch(data)).blob()
 await navigator.clipboard.write([new ClipboardItem({'image/png':blob})])
 await chrome.tabs.create({url:'https://img2url.net/'})
 }catch{error()}
 }
}).catch(error)
