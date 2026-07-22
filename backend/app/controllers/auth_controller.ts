import type { HttpContext } from '@adonisjs/core/http'
import Profile from '#models/profile'

export default class AuthController {
  async me({ auth, response }: HttpContext) {
    const user = auth.user!
    const profile = await Profile.findOrFail(user.id)
    return response.json(profile)
  }

  async login({ request, auth, response }: HttpContext) {
    const { email, password } = request.only(['email', 'password'])
    const user = await Profile.verifyCredentials(email, password)
    const token = await auth.use('api').generate(user)
    const profile = await Profile.findOrFail(user.id)
    return response.json({ token: token.value, profile })
  }

  async register({ request, response }: HttpContext) {
    const data = request.only([
      'email', 'password', 'display_name',
      'phone', 'bank_account', 'ifsc', 'pan',
      'investment', 'parent_user_id',
    ])

    const profile = await Profile.create({
      ...data,
      role: 'user',
      status: 'pending',
      depth: data.parent_user_id ? 2 : 0,
    })

    return response.status(201).json(profile)
  }

  async logout({ auth, response }: HttpContext) {
    await auth.use('api').revoke()
    return response.json({ success: true })
  }
}
