import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: 'src/bootstrap/start.ts',
  format: 'esm',
  platform: 'node',

  outDir: 'dist',
  clean: true,
  fixedExtension: true,

  sourcemap: true,
  minify: false,
  treeshake: true,
  dts: false,
})
