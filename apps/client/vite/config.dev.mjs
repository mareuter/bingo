import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      output: {
        codeSplitting: {
          groups: [
                        {
              name: 'phaser',
              test: /node_modules\/phaser/
            }
          ]
        }
      },
    },
  },
  server: {
    port: 8080,
  },
})
