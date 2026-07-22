import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/orm'
import Profile from './profile.js'
import Payout from './payout.js'

export default class Investment extends BaseModel {
  @column({ isPrimary: true })
  declare id: string

  @column()
  declare investor_id: string

  @column()
  declare created_by: string

  @column()
  declare admin_id: string

  @column()
  declare name: string

  @column()
  declare email: string | null

  @column()
  declare phone: string | null

  @column()
  declare pan: string | null

  @column()
  declare bank_account: string | null

  @column()
  declare ifsc: string | null

  @column()
  declare amount: number

  @column()
  declare monthly_return_pct: number

  @column()
  declare reward_pct: number | null

  @column()
  declare status: 'pending_admin' | 'pending_super' | 'active' | 'completed' | 'rejected'

  @column()
  declare approved_by: string | null

  @column.dateTime()
  declare approved_at: DateTime | null

  @column.date()
  declare start_date: DateTime | null

  @column.date()
  declare end_date: DateTime | null

  @column()
  declare months_paid: number

  @column()
  declare total_paid: number

  @column()
  declare remaining: number

  @column.dateTime({ autoCreate: true })
  declare created_at: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updated_at: DateTime

  @belongsTo(() => Profile, { foreignKey: 'investor_id' })
  declare investor: BelongsTo<typeof Profile>

  @belongsTo(() => Profile, { foreignKey: 'admin_id' })
  declare admin: BelongsTo<typeof Profile>

  @hasMany(() => Payout)
  declare payouts: HasMany<typeof Payout>
}
