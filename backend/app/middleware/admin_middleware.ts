import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class AdminMiddleware {
  async handle({ auth, response }: HttpContext, next: NextFn) {
    const user = auth.user!
    const Profile = await import('#models/profile')
    const profile = await Profile.default.findOrFail(user.id)

    if (profile.role !== 'admin' && profile.role !== 'super_admin') {
      return response.status(403).json({ error: 'Admin access required' })
    }

    await next()
  }
}
