import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'investments'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary()
      table.uuid('investor_id').references('id').inTable('profiles').onDelete('CASCADE')
      table.uuid('created_by').references('id').inTable('profiles').onDelete('CASCADE')
      table.uuid('admin_id').references('id').inTable('profiles').onDelete('CASCADE')
      table.string('name').notNullable()
      table.string('email').nullable()
      table.string('phone').nullable()
      table.string('pan').nullable()
      table.string('bank_account').nullable()
      table.string('ifsc').nullable()
      table.decimal('amount', 15, 2).notNullable()
      table.decimal('monthly_return_pct', 5, 2).notNullable()
      table.decimal('reward_pct', 5, 2).nullable()
      table.enum('status', ['pending_admin', 'pending_super', 'active', 'completed', 'rejected']).defaultTo('pending_admin')
      table.uuid('approved_by').nullable()
      table.timestamp('approved_at').nullable()
      table.date('start_date').nullable()
      table.date('end_date').nullable()
      table.integer('months_paid').defaultTo(0)
      table.decimal('total_paid', 15, 2).defaultTo(0)
      table.decimal('remaining', 15, 2).defaultTo(0)
      table.timestamp('created_at').defaultTo(this.now())
      table.timestamp('updated_at').defaultTo(this.now())
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
