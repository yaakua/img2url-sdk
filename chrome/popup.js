const button = document.querySelector('button')
const statusLine = document.querySelector('p')

// Runs in an isolated world on the upload page. Wait for the hydrated picker.
async function queueScreenshot(data) {
  if (location.origin !== 'https://img2url.net' || location.pathname !== '/') return false
  const blob = await (await fetch(data)).blob()
  for (let i = 0; i < 150; i++) {
    const input = document.querySelector('.is-drop input[type=file]')
    if (input && !input.closest('astro-island[ssr]') &&
        input.parentElement.querySelector('.is-picker:enabled')) {
      const transfer = new DataTransfer()
      transfer.items.add(new File([blob], 'screenshot.png', {type:'image/png'}))
      input.files = transfer.files
      input.dispatchEvent(new Event('change', {bubbles:true}))
      return true
    }
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  return false
}

chrome.tabs.captureVisibleTab({format:'png'}).then(data => {
  document.querySelector('img').src = data
  button.disabled = false
  button.onclick = async () => {
    button.disabled = true
    statusLine.textContent = 'Keep this popup open while Img2URL loads…'
    let tab
    try {
      tab = await chrome.tabs.create({url:'https://img2url.net/',active:false})
      for (let i = 0; i < 100; i++) {
        const current = await chrome.tabs.get(tab.id)
        if (current.url === 'https://img2url.net/' && current.status === 'complete') {
          const [frame] = await chrome.scripting.executeScript({
            target:{tabId:tab.id}, func:queueScreenshot, args:[data]
          })
          if (!frame.result) break
          await chrome.tabs.update(tab.id,{active:true})
          return
        }
        await new Promise(resolve => setTimeout(resolve, 150))
      }
    } catch {}
    statusLine.textContent = 'Could not queue the screenshot. Check your connection and site access.'
    button.disabled = false
  }
}).catch(() => { statusLine.textContent = 'Cannot capture this tab. Try a regular web page.' })
