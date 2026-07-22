import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const AuthController = () => import('#controllers/auth_controller')
const UsersController = () => import('#controllers/users_controller')
const InvestmentsController = () => import('#controllers/investments_controller')

// Public
router.post('/api/auth/register', [AuthController, 'register'])
router.post('/api/auth/login', [AuthController, 'login'])

// Authenticated
router.group(() => {
  router.get('/api/auth/me', [AuthController, 'me'])
  router.post('/api/auth/logout', [AuthController, 'logout'])

  // Users
  router.get('/api/users', [UsersController, 'index'])
  router.get('/api/users/downlines', [UsersController, 'downlines'])
  router.get('/api/users/:id', [UsersController, 'show'])

  // Admin only
  router.group(() => {
    router.post('/api/users', [UsersController, 'createUser'])
    router.patch('/api/users/:id/role', [UsersController, 'updateRole'])
    router.patch('/api/users/:id/approve', [UsersController, 'approveUser'])
  }).use(middleware.admin())

  // Investments
  router.get('/api/investments', [InvestmentsController, 'index'])
  router.get('/api/investments/:id', [InvestmentsController, 'show'])
  router.post('/api/investments', [InvestmentsController, 'store'])
  router.patch('/api/investments/:id', [InvestmentsController, 'update'])

  // Super admin only
  router.group(() => {
    router.get('/api/investments/pending', [InvestmentsController, 'pending'])
    router.post('/api/investments/:id/approve', [InvestmentsController, 'approve'])
    router.post('/api/investments/:id/reject', [InvestmentsController, 'reject'])
  }).use(middleware.superAdmin())
}).use(middleware.auth())
