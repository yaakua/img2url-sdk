import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

const read = path => readFileSync(path)
const json = path => JSON.parse(read(path))
const pkg = json('package.json')
const registry = json('server.json')
const version = pkg.version
const zip = (file, path) => execFileSync('unzip',['-p','dist/'+file,path])
const tgz = 'img2url-net-'+version+'.tgz'
const wheel = 'img2url_net-'+version+'-py3-none-any.whl'
const source = 'img2url_net-'+version+'.tar.gz'
const tar = (file,path) => execFileSync('tar',['-xOzf','dist/'+file,path])
assert.equal(registry.name,pkg.mcpName)
assert.equal(registry.packages[0].identifier,pkg.name)
for (const name of ['chrome/manifest.json','obsidian/manifest.json','vscode/package.json','server.json']) {
  assert.equal(json(name).version,version,name)
}
assert.equal(registry.packages[0].version,version)
for (const file of [...pkg.files,'package.json','README.md','LICENSE']) {
  assert.deepEqual(tar(tgz,'package/'+file),read(file),file)
}
for (const file of ['manifest.json','main.js']) {
  assert.deepEqual(zip('obsidian.zip',file),read('obsidian/'+file))
  assert.deepEqual(read('dist/'+file),read('obsidian/'+file))
}
for (const file of ['manifest.json','popup.js','popup.html',...Object.values(json('chrome/manifest.json').icons)]) {
  assert.deepEqual(zip('chromium.zip',file),read('chrome/'+file),file)
}
assert.deepEqual(zip('img2url.vsix','extension/main.js'),read('vscode/main.js'))
assert.equal(JSON.parse(zip('img2url.vsix','extension/package.json')).version,version)
assert.deepEqual(zip(wheel,'img2url_net.py'),read('python/img2url_net.py'))
assert.deepEqual(tar(source,'img2url_net-'+version+'/img2url_net.py'),read('python/img2url_net.py'))
const files=[tgz,wheel,source,'chromium.zip','img2url.vsix','obsidian.zip','manifest.json','main.js']
const sums=files.map(file=>createHash('sha256').update(read('dist/'+file)).digest('hex')+'  '+file+'\n')
writeFileSync('dist/SHA256SUMS',sums.join(''))
console.log('Verified '+files.length+' artifacts for '+version)
