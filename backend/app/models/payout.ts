import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/orm'
import Investment from './investment.js'
import Profile from './profile.js'

export default class Payout extends BaseModel {
  @column({ isPrimary: true })
  declare id: string

  @column()
  declare investment_id: string

  @column()
  declare user_id: string

  @column()
  declare amount: number

  @column()
  declare days_covered: number | null

  @column.date()
  declare period_start: DateTime | null

  @column.date()
  declare period_end: DateTime | null

  @column()
  declare month_number: number | null

  @column()
  declare status: 'pending' | 'paid'

  @column.dateTime()
  declare paid_at: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare created_at: DateTime

  @belongsTo(() => Investment)
  declare investment: BelongsTo<typeof Investment>

  @belongsTo(() => Profile)
  declare user: BelongsTo<typeof Profile>
}
