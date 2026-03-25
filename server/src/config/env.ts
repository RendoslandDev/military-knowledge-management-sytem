import dotenv from 'dotenv';
dotenv.config();

function required(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env variable: ${key}`);
  return val;
}

function optional(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const env = {
  nodeEnv:                optional('NODE_ENV', 'development'),
  port:                   parseInt(optional('PORT', '3001'), 10),
  isDev:                  optional('NODE_ENV', 'development') === 'development',

  databaseUrl:            required('DATABASE_URL'),

  jwtSecret:              required('JWT_SECRET'),
  jwtExpiresIn:           optional('JWT_EXPIRES_IN', '15m'),
  jwtRefreshSecret:       required('JWT_REFRESH_SECRET'),
  jwtRefreshExpiresIn:    optional('JWT_REFRESH_EXPIRES_IN', '7d'),

  corsOrigin:             optional('CORS_ORIGIN', 'http://localhost:5173'),

  bcryptRounds:           parseInt(optional('BCRYPT_ROUNDS', '12'), 10),

  rateLimitWindowMs:      parseInt(optional('RATE_LIMIT_WINDOW_MS', '900000'), 10),
  rateLimitMax:           parseInt(optional('RATE_LIMIT_MAX', '100'), 10),
} as const;
