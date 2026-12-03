import { getPeruLocalDate } from './utils'

describe('getPeruLocalDate', () => {
  it('devuelve la fecha calendario de Peru (UTC-5) para una instante donde UTC ya avanzo de dia', () => {
    const instant = new Date('2026-09-22T01:00:00.000Z')
    expect(getPeruLocalDate(instant)).toBe('2026-09-21')
  })

  it('devuelve el mismo dia cuando aun no ha cambiado la fecha en Peru', () => {
    const instant = new Date('2026-09-21T13:00:00.000Z')
    expect(getPeruLocalDate(instant)).toBe('2026-09-21')
  })

  it('usa la fecha actual cuando no se pasa ninguna', () => {
    const value = getPeruLocalDate()
    expect(value).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})