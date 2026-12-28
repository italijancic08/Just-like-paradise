import fs from 'node:fs'
const read = (p) => fs.readFileSync('dist/' + p, 'utf8')
let html = read('index.html')
  .replace(/<script[^>]+src="[^"]+"[^>]*><\/script>/, '')
  .replace(/<link[^>]+href="\.\/([^"]+\.css)"[^>]*>/g, (_, p) => '<style>' + read(p) + '</style>')
html = html.replace(
  '</body>',
  () => '<script>' + read('juego.js').replace(/<\/script/gi, '<\\/script') + '</script></body>',
)
fs.writeFileSync('JUGAR.html', html)
