import { ExceptionHandler } from '@adonisjs/core/http'

export default class HttpExceptionHandler extends ExceptionHandler {
  debug = true

  async handle(error: any, ctx: any) {
    if (error.code === 'E_ROW_NOT_FOUND') {
      return ctx.response.status(404).json({ error: 'Not found' })
    }
    if (error.code === 'E_UNAUTHORIZED_ACCESS') {
      return ctx.response.status(401).json({ error: 'Unauthorized' })
    }
    return super.handle(error, ctx)
  }
}
