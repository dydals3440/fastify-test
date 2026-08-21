import { mkdir, writeFile } from 'node:fs/promises'

import { resolve } from 'node:path'

import { buildApp } from '../src/bootstrap/build-app'
import { buildContainer } from '../src/bootstrap/build-container'
import { parseEnv } from '../src/config/env'

async function main(): Promise<void> {
  const config = parseEnv({
    NODE_ENV: 'test',

    SERVICE_NAME: 'publish-flow-api',

    SERVICE_VERSION: '0.1.0',

    HOST: '127.0.0.1',

    PORT: '0',

    LOG_LEVEL: 'silent',
  })

  const container = buildContainer(config)

  const app = await buildApp({
    config,
    container,
  })

  try {
    const document = app.swagger()

    const outputDirectory = resolve('openapi')

    const outputPath = resolve(outputDirectory, 'openapi.json')

    await mkdir(outputDirectory, {
      recursive: true,
    })

    await writeFile(outputPath, JSON.stringify(document, null, 2), 'utf8')

    console.log(`OpenAPI generated: ${outputPath}`)
  } finally {
    await app.close()
  }
}

await main()
