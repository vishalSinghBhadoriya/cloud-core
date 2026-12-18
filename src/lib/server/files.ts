import 'server-only'
import { inflateRawSync } from 'node:zlib'
import sharp from 'sharp'
import type { Attachment } from '../leads'
import { limit } from '../leads'
// Read only the two essential OOXML entries, with hard limits on inflated output.
function wordDocument(buf: Buffer) {
  const end = buf.lastIndexOf(Buffer.from('504b0506', 'hex'))
  if (end < 0 || buf.readUInt32LE(0) !== 0x04034b50) return false
  let offset = buf.readUInt32LE(end + 16),
    content = false,
    doc = false
  const count = buf.readUInt16LE(end + 10)
  if (count > 1500) return false
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(offset) !== 0x02014b50) return false
    const length = buf.readUInt16LE(offset + 28),
      name = buf.toString('utf8', offset + 46, offset + 46 + length)
    if (/vbaProject|\.exe$|\.\.\//i.test(name)) return false
    if (name === '[Content_Types].xml' || name === 'word/document.xml') {
      const start = buf.readUInt32LE(offset + 42)
      if (buf.readUInt32LE(start) !== 0x04034b50) return false
      const pos = start + 30 + buf.readUInt16LE(start + 26) + buf.readUInt16LE(start + 28)
      const data = buf.subarray(pos, pos + buf.readUInt32LE(offset + 20))
      const xml = (
        buf.readUInt16LE(offset + 10) === 8
          ? inflateRawSync(data, { maxOutputLength: 8 * 1024 * 1024 })
          : data
      ).toString()
      if (name === 'word/document.xml') {
        if (doc || !/<w:document[ >]/.test(xml)) return false
        doc = true
      } else {
        if (content || !xml.includes('wordprocessingml.document.main+xml')) return false
        content = true
      }
    }
    offset += 46 + length + buf.readUInt16LE(offset + 30) + buf.readUInt16LE(offset + 32)
  }
  return content && doc
}
export async function validFile(buf: Buffer, file: Attachment) {
  if (buf.length !== file.size || !buf.length || buf.length > limit) return false
  try {
    if (file.ext === 'pdf')
      return (
        /^%PDF-[12]\.\d/.test(buf.toString('ascii', 0, 8)) &&
        /%%EOF\s*$/.test(buf.toString('latin1', Math.max(0, buf.length - 1024))) &&
        buf.includes(Buffer.from('startxref'))
      )
    if (file.ext === 'docx') return wordDocument(buf)
    const image = sharp(buf, { limitInputPixels: 25000000, failOn: 'error' })
    if ((await image.metadata()).format !== (file.ext === 'png' ? 'png' : 'jpeg')) return false
    await image.resize(1, 1).toBuffer()
    return true
  } catch {
    return false
  }
}
