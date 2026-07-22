import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'payouts'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary()
      table.uuid('investment_id').references('id').inTable('investments').onDelete('CASCADE')
      table.uuid('user_id').references('id').inTable('profiles').onDelete('CASCADE')
      table.decimal('amount', 15, 2).notNullable()
      table.integer('days_covered').nullable()
      table.date('period_start').nullable()
      table.date('period_end').nullable()
      table.integer('month_number').nullable()
      table.enum('status', ['pending', 'paid']).defaultTo('pending')
      table.timestamp('paid_at').nullable()
      table.timestamp('created_at').defaultTo(this.now())
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
