export const env = import.meta.env

export const {
  PORT = '7002',
  
  LOCAL_DATABASE_URL,
  DB = 'prod'
} = env


export const ENV_ORIGINS = (env.ENV_ORIGINS ?? '').split(' ')
