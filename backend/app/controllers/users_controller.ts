import type { HttpContext } from '@adonisjs/core/http'
import Profile from '#models/profile'

function generateTrdId(): string {
  const digits = Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)).join('')
  return `TRD${digits}`
}

export default class UsersController {
  async index({ request, response }: HttpContext) {
    const page = request.input('page', 1)
    const role = request.input('role')
    const search = request.input('search')

    let query = Profile.query().orderBy('created_at', 'desc')

    if (role && role !== 'all') query = query.where('role', role)
    if (search) {
      query = query.where((q) => {
        q.where('display_name', 'ilike', `%${search}%`)
          .orWhere('email', 'ilike', `%${search}%`)
          .orWhere('user_id', 'ilike', `%${search}%`)
      })
    }

    const users = await query.paginate(page, 20)
    return response.json(users)
  }

  async show({ params, response }: HttpContext) {
    const profile = await Profile.query()
      .where('id', params.id)
      .orWhere('user_id', params.id)
      .firstOrFail()
    return response.json(profile)
  }

  async updateRole({ request, params, response }: HttpContext) {
    const { role } = request.only(['role'])
    const profile = await Profile.findOrFail(params.id)

    if (profile.id === request.ctx!.auth.user!.id) {
      return response.status(400).json({ error: 'Cannot change your own role' })
    }

    profile.role = role
    await profile.save()
    return response.json(profile)
  }

  async createUser({ request, response }: HttpContext) {
    const data = request.only([
      'email', 'password', 'display_name',
      'phone', 'bank_account', 'ifsc', 'pan', 'investment',
      'role', 'parent_user_id',
    ])

    // Generate unique TRD ID
    let userId = generateTrdId()
    for (let i = 0; i < 5; i++) {
      const exists = await Profile.findBy('user_id', userId)
      if (!exists) break
      userId = generateTrdId()
    }

    // Find parent depth
    let depth = 0
    if (data.parent_user_id) {
      const parent = await Profile.findByOrFail('user_id', data.parent_user_id)
      depth = parent.depth + 1
    }

    const isAdmin = data.role === 'admin'
    const profile = await Profile.create({
      ...data,
      user_id: userId,
      depth,
      status: isAdmin ? 'active' : 'pending',
      approved_by: isAdmin ? request.ctx!.auth.user!.id : null,
      approved_at: isAdmin ? new Date() : null,
    })

    return response.status(201).json(profile)
  }

  async approveUser({ params, response }: HttpContext) {
    const profile = await Profile.findOrFail(params.id)
    profile.status = 'active'
    profile.approved_by = params.id
    profile.approved_at = new Date()
    await profile.save()
    return response.json(profile)
  }

  async downlines({ auth, response }: HttpContext) {
    const user = auth.user!
    const profile = await Profile.findOrFail(user.id)

    const downlines = await Profile.query()
      .where('parent_user_id', profile.user_id)
      .orderBy('created_at', 'desc')

    return response.json(downlines)
  }
}
