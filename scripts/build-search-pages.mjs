import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const origin = 'https://www.williamkieffer.works'
const pages = JSON.parse(await readFile('src/site-pages.json', 'utf8'))
const template = await readFile('dist/index.html', 'utf8')
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

for (const [route, page] of Object.entries(pages)) {
  const directory = path.join('dist', route)
  const html = template
    .replace(/<title>[^<]*<\/title>/, '<title>' + escape(page.title) + '</title>')
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, '<meta name="description" content="' + escape(page.description) + '">')
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, '<link rel="canonical" href="' + origin + route + '">')
  await mkdir(directory, { recursive: true })
  await writeFile(path.join(directory, 'index.html'), html)
}

const urls = Object.keys(pages).map(route => '  <url><loc>' + origin + route + '</loc></url>')
await writeFile('dist/sitemap.xml', ['<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>', ''].join('\n'))
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
await copyFile('staticwebapp.config.json', 'dist/staticwebapp.config.json')
