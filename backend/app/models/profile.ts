import { DateTime } from 'luxon'
import { BaseModel, column, hasMany, belongsTo } from '@adonisjs/lucid/orm'
import type { HasMany, BelongsTo } from '@adonisjs/lucid/orm'
import Investment from './investment.js'
import Payout from './payout.js'

export default class Profile extends BaseModel {
  @column({ isPrimary: true })
  declare id: string

  @column()
  declare user_id: string

  @column()
  declare display_name: string | null

  @column()
  declare email: string | null

  @column()
  declare phone: string | null

  @column()
  declare bank_account: string | null

  @column()
  declare ifsc: string | null

  @column()
  declare pan: string | null

  @column()
  declare investment: number | null

  @column()
  declare role: 'super_admin' | 'admin' | 'user'

  @column()
  declare status: 'pending' | 'active' | 'suspended'

  @column()
  declare parent_user_id: string | null

  @column()
  declare depth: number

  @column()
  declare approved_by: string | null

  @column.dateTime()
  declare approved_at: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare created_at: DateTime

  @hasMany(() => Investment, { foreignKey: 'investor_id' })
  declare investments: HasMany<typeof Investment>

  @hasMany(() => Investment, { foreignKey: 'admin_id' })
  declare managedInvestments: HasMany<typeof Investment>

  @hasMany(() => Payout)
  declare payouts: HasMany<typeof Payout>
}
