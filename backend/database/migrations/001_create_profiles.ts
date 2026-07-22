import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'profiles'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary()
      table.string('user_id', 9).unique().notNullable()
      table.string('display_name').nullable()
      table.string('email').nullable()
      table.string('phone').nullable()
      table.string('bank_account').nullable()
      table.string('ifsc').nullable()
      table.string('pan').nullable()
      table.decimal('investment', 15, 2).nullable()
      table.enum('role', ['super_admin', 'admin', 'user']).defaultTo('user')
      table.enum('status', ['pending', 'active', 'suspended']).defaultTo('pending')
      table.string('parent_user_id').nullable()
      table.integer('depth').defaultTo(0)
      table.uuid('approved_by').nullable()
      table.timestamp('approved_at').nullable()
      table.timestamp('created_at').defaultTo(this.now())
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
