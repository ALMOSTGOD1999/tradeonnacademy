import type { HttpContext } from '@adonisjs/core/http'
import Investment from '#models/investment'
import Profile from '#models/profile'

export default class InvestmentsController {
  async index({ auth, response }: HttpContext) {
    const user = auth.user!
    const profile = await Profile.findOrFail(user.id)

    let query = Investment.query()
      .preload('investor')
      .preload('admin')
      .orderBy('created_at', 'desc')

    if (profile.role === 'super_admin') {
      // sees all
    } else if (profile.role === 'admin') {
      query = query.where('admin_id', profile.id)
    } else {
      query = query.where((q) => {
        q.where('investor_id', profile.id).orWhere('created_by', profile.id)
      })
    }

    const investments = await query
    return response.json(investments)
  }

  async store({ request, auth, response }: HttpContext) {
    const user = auth.user!
    const caller = await Profile.findOrFail(user.id)
    const data = request.only([
      'name', 'email', 'phone', 'pan', 'bank_account', 'ifsc',
      'amount', 'monthly_return_pct', 'investor_id',
    ])

    const investorId = data.investor_id || user.id
    const isSuperAdmin = caller.role === 'super_admin'

    // Find admin
    let adminId = investorId
    if (caller.role === 'user' || investorId !== user.id) {
      const investor = await Profile.find(investorId)
      if (investor?.parent_user_id) {
        const parent = await Profile.findBy('user_id', investor.parent_user_id)
        if (parent) adminId = parent.id
      }
    }

    const monthlyReturn = data.amount * (data.monthly_return_pct / 100)
    const totalReturn = monthlyReturn * 15

    const investment = await Investment.create({
      ...data,
      investor_id: investorId,
      created_by: user.id,
      admin_id: adminId,
      status: isSuperAdmin ? 'pending_super' : 'pending_admin',
      remaining: totalReturn,
    })

    await investment.load('investor')
    await investment.load('admin')
    return response.status(201).json(investment)
  }

  async show({ params, response }: HttpContext) {
    const investment = await Investment.query()
      .where('id', params.id)
      .preload('investor')
      .preload('admin')
      .firstOrFail()

    // Calculate payout info if active
    let dailyIncome = 0
    let remainingDays = 0

    if (investment.status === 'active' && investment.start_date && investment.end_date) {
      const now = new Date()
      const start = investment.start_date.toJSDate()
      const end = investment.end_date.toJSDate()
      const monthlyReturn = investment.amount * (investment.monthly_return_pct / 100)
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()

      dailyIncome = monthlyReturn / daysInMonth
      remainingDays = Math.max(0, Math.ceil((end.getTime() - Math.max(now.getTime(), start.getTime())) / 86400000))
    }

    return response.json({
      ...investment.toJSON(),
      dailyIncome: Math.round(dailyIncome * 100) / 100,
      remainingDays,
    })
  }

  async update({ request, params, auth, response }: HttpContext) {
    const user = auth.user!
    const investment = await Investment.findOrFail(params.id)
    const profile = await Profile.findOrFail(user.id)

    const isSuperAdmin = profile.role === 'super_admin'
    const isManagingAdmin = investment.admin_id === user.id

    if (!isSuperAdmin && !isManagingAdmin) {
      return response.status(403).json({ error: 'Not authorized' })
    }

    const updates = request.only([
      'name', 'email', 'phone', 'pan', 'bank_account', 'ifsc',
      'amount', 'monthly_return_pct', 'reward_pct', 'submit_to_super',
    ])

    investment.merge(updates)

    if (updates.amount || updates.monthly_return_pct) {
      const mr = investment.amount * (investment.monthly_return_pct / 100)
      investment.remaining = mr * (15 - investment.months_paid)
    }

    if (updates.submit_to_super && !isSuperAdmin) {
      investment.status = 'pending_super'
    }

    await investment.save()
    return response.json(investment)
  }

  async approve({ params, response }: HttpContext) {
    const investment = await Investment.findOrFail(params.id)

    const now = new Date()
    const start = new Date(now)
    start.setDate(start.getDate() + 2)
    const end = new Date(start)
    end.setMonth(end.getMonth() + 15)

    investment.status = 'active'
    investment.approved_at = new Date()
    investment.start_date = start
    investment.end_date = end
    await investment.save()

    return response.json(investment)
  }

  async reject({ params, response }: HttpContext) {
    const investment = await Investment.findOrFail(params.id)
    investment.status = 'rejected'
    await investment.save()
    return response.json(investment)
  }

  async pending({ auth, response }: HttpContext) {
    const user = auth.user!
    const profile = await Profile.findOrFail(user.id)

    if (profile.role !== 'super_admin') {
      return response.status(403).json({ error: 'Only super admin' })
    }

    const pending = await Investment.query()
      .where('status', 'pending')
      .preload('investor')
      .orderBy('created_at', 'desc')

    return response.json(pending)
  }
}
