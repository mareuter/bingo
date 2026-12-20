import { defineConfig } from 'vite'

const colyseusSdkDebug = () => {
  return {
    name: 'colyseus-sdk-debug',
    transform(code, id) {
      if (!id.endsWith('colyseus.ts')) return null
      return {
        code: `import '@colyseus/sdk/debug'\n${code}`,
        map: null,
      }
    },
  }
}

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'phaser',
              test: /node_modules\/phaser/,
            },
          ],
        },
      },
    },
  },
  server: {
    port: 8080,
  },
  plugins: [colyseusSdkDebug()],
})
