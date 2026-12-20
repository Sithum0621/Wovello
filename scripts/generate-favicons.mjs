import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import toIco from 'to-ico'

const root = process.cwd()
/** Square W mark — favicon only (not navbar/footer). */
const sourceFavicon = path.join(root, 'src', 'assets', 'favicon-source.png')
const publicDir = path.join(root, 'public')

const siteBackground = { r: 8, g: 15, b: 26, alpha: 1 }

const outputs = [
  { file: 'favicon-16x16.png', size: 16 },
  { file: 'favicon-32x32.png', size: 32 },
  { file: 'favicon-48x48.png', size: 48 },
  { file: 'favicon-192x192.png', size: 192 },
  { file: 'favicon-512x512.png', size: 512 },
  { file: 'favicon.png', size: 48 },
  { file: 'apple-touch-icon.png', size: 180 },
]

async function prepareSquareSource() {
  const metadata = await sharp(sourceFavicon).metadata()
  const width = metadata.width ?? 0
  const height = metadata.height ?? 0
  if (!width || !height) {
    throw new Error(`Could not read dimensions from ${sourceFavicon}`)
  }

  if (width === height) {
    return sharp(sourceFavicon)
  }

  const cropSize = Math.min(width, height)
  return sharp(sourceFavicon).extract({
    left: 0,
    top: Math.max(0, Math.round((height - cropSize) / 2)),
    width: cropSize,
    height: cropSize,
  })
}

async function main() {
  const squareMark = await prepareSquareSource()

  for (const { file, size } of outputs) {
    const buffer = await squareMark
      .clone()
      .resize(size, size, { fit: 'contain', background: siteBackground })
      .png()
      .toBuffer()
    await fs.writeFile(path.join(publicDir, file), buffer)
  }

  const icoBuffer = await toIco([
    await squareMark.clone().resize(16, 16, { fit: 'contain', background: siteBackground }).png().toBuffer(),
    await squareMark.clone().resize(32, 32, { fit: 'contain', background: siteBackground }).png().toBuffer(),
    await squareMark.clone().resize(48, 48, { fit: 'contain', background: siteBackground }).png().toBuffer(),
  ])
  await fs.writeFile(path.join(publicDir, 'favicon.ico'), icoBuffer)

  console.log('Generated favicon assets from src/assets/favicon-source.png:')
  for (const { file } of outputs) {
    console.log(` - public/${file}`)
  }
  console.log(' - public/favicon.ico')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
