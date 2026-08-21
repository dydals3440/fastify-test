import { loadEnvFile } from 'node:process'

export function loadLocalEnvFile(path = '.env'): void {
  try {
    loadEnvFile(path)
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code

    if (code !== 'ENOENT') {
      throw error
    }
  }
}
