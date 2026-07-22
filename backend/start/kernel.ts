import router from '@adonisjs/core/services/router'
import server from '@adonisjs/core/services/server'

server.errorHandler(() => import('#app/exceptions/handler'))

server.use([
  () => import('@adonisjs/bodyparser/bodyparser_middleware'),
  () => import('@adonisjs/cors/cors_middleware'),
  () => import('@adonisjs/auth/initialize_auth_middleware'),
])

export const middleware = router.named({
  auth: () => import('@adonisjs/auth/auth_middleware'),
  admin: () => import('#app/middleware/admin_middleware'),
  superAdmin: () => import('#app/middleware/super_admin_middleware'),
})
