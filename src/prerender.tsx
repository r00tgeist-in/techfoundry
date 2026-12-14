import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import { App } from './App'
import { routes } from './Pages'

const shell = readFileSync('dist/index.html', 'utf8')
for (const { path, title, description } of routes) {
  const head = renderToStaticMarkup(<><title>{title}</title><meta name="description" content={description}/></>)
  const content = renderToString(<App path={path}/>)
  mkdirSync('dist' + path, { recursive: true })
  writeFileSync('dist' + path + 'index.html', shell
    .replace('<title>TechFoundry</title>', () => head)
    .replace('<div id="root"></div>', () => '<div id="root">' + content + '</div>'))
}
