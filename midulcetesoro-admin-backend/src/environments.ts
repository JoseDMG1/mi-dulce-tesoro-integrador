import 'dotenv/config'

export abstract class Environments {
  public static DATABASE_HOST: string = process.env.DATABASE_HOST || 'localhost'
  public static DATABASE_PORT: string = process.env.DATABASE_PORT || '3306'
  public static DATABASE_USERNAME: string = process.env.DATABASE_USERNAME || ''
  public static DATABASE_PASSWORD: string = process.env.DATABASE_PASSWORD || ''
  public static DATABASE_NAME: string = process.env.DATABASE_NAME || ''
  public static LOGIFLY_BASE_URL = process.env.LOGIFLY_BASE_URL
  public static LOGIFLY_EMAIL = process.env.LOGIFLY_EMAIL
  public static LOGIFLY_PASSWORD = process.env.LOGIFLY_PASSWORD
  public static MOCK_AUTH = process.env.MOCK_AUTH === 'true'
  public static JWT_SECRET = process.env.JWT_SECRET || 'mock-super-secret-key'
  // --- DeepSeek ---
  public static DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || ''
  public static DEEPSEEK_ENABLED = Boolean(process.env.DEEPSEEK_API_KEY)
  public static DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com'
  public static DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-flash'
  // --- WhatsApp (envío de respuestas vía Evolution API) ---
  public static WHATSAPP_ENABLED = process.env.WHATSAPP_ENABLED === 'true'
  public static WHATSAPP_EVOLUTION_URL = process.env.WHATSAPP_EVOLUTION_URL || ''
  public static WHATSAPP_EVOLUTION_APIKEY = process.env.WHATSAPP_EVOLUTION_APIKEY || ''
  public static WHATSAPP_EVOLUTION_INSTANCE = process.env.WHATSAPP_EVOLUTION_INSTANCE || 'dulce-ia'
  public static WHATSAPP_TARGET_NUMBER = process.env.WHATSAPP_TARGET_NUMBER || ''
  public static CORS_ORIGINS: string[] = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:3000,http://localhost:8080')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
  public static ORIGIN: string = process.env.ORIGIN || 'midulcetesoro-api.jemgdev.click'
}
