/**
 * Security utilities for file validation.
 */

// Common magic bytes (First 4 bytes of a file)
const MAGIC_BYTES = {
  PNG: [0x89, 0x50, 0x4e, 0x47],
  JPG: [0xff, 0xd8, 0xff],
  PDF: [0x25, 0x50, 0x44, 0x46],
  GLB: [0x67, 0x6c, 0x54, 0x46], // glTF binary
}

/**
 * Validates file size (default limit: 5MB)
 */
export const validateFileSize = (file: File, limitMB = 5): boolean => {
  const limitBytes = limitMB * 1024 * 1024
  return file.size <= limitBytes
}

/**
 * Checks file integrity using Magic Bytes.
 * This prevents simple file extension renaming attacks.
 */
export const checkFileIntegrity = async (file: File): Promise<boolean> => {
  const header = await readFileHeader(file)
  const hexHeader = Array.from(header).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase()

  // Basic check for common types
  if (file.type === 'image/png' && !isMatch(header, MAGIC_BYTES.PNG)) return false
  if (file.type === 'image/jpeg' && !isMatch(header, MAGIC_BYTES.JPG)) return false
  if (file.name.endsWith('.glb') && !isMatch(header, MAGIC_BYTES.GLB)) return false
  
  return true
}

const readFileHeader = (file: File): Promise<Uint8Array> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer))
    reader.onerror = reject
    reader.readAsArrayBuffer(file.slice(0, 4))
  })
}

const isMatch = (header: Uint8Array, magic: number[]): boolean => {
  return magic.every((byte, i) => header[i] === byte)
}
