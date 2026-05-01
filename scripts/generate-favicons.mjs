import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import toIco from 'to-ico'

const root = process.cwd()
const sourceSvg = path.join(root, 'public', 'favicon.svg')
const outPng = path.join(root, 'public', 'favicon.png')
const outIco = path.join(root, 'public', 'favicon.ico')

async function main() {
  const svg = await fs.readFile(sourceSvg)

  const pngBuffer = await sharp(svg).resize(512, 512).png().toBuffer()
  await fs.writeFile(outPng, pngBuffer)

  const icoBuffer = await toIco([
    await sharp(svg).resize(16, 16).png().toBuffer(),
    await sharp(svg).resize(32, 32).png().toBuffer(),
    await sharp(svg).resize(48, 48).png().toBuffer(),
    await sharp(svg).resize(64, 64).png().toBuffer(),
  ])
  await fs.writeFile(outIco, icoBuffer)

  console.log('Generated favicon assets:')
  console.log(' - public/favicon.png')
  console.log(' - public/favicon.ico')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
