// Electron renderer fetch sends browser metadata that the server-only API rejects.
import {request} from 'node:https'
export async function sendImage(bytes, format, key, operationKey) {
  if (!key) throw Error('Missing IMG2URL_KEY')
  const form = new FormData()
  form.set('file', new Blob([bytes], {type:'image/'+format}), 'image.'+format)
  const body = new Response(form)
  const payload = Buffer.from(await body.arrayBuffer())
  return new Promise((resolve,reject) => {
    const req = request('https://img2url.net/v1/uploads', {
      method:'POST', signal:AbortSignal.timeout(90000),
      headers:{Authorization:'Bearer '+key,'Idempotency-Key':operationKey,
        'Content-Type':body.headers.get('content-type'),'Content-Length':payload.length}
    }, res => {
      let text = ''
      res.setEncoding('utf8')
      res.on('error',reject)
      res.on('data',chunk => { text += chunk })
      res.on('end',() => {
        if (res.statusCode !== 200) return reject(Error('Upload HTTP '+res.statusCode))
        try { resolve(JSON.parse(text)) } catch { reject(Error('Invalid upload response')) }
      })
    })
    req.on('error',reject)
    req.end(payload)
  })
}
