import { defineConfig } from '@adonisjs/core/hash'

export default defineConfig({
  default: 'argon',
  list: {
    argon: {
      driver: 'argon2',
      variant: 'id',
      iterations: 3,
      memory: 4096,
      parallelism: 1,
      saltSize: 16,
    },
  },
})
