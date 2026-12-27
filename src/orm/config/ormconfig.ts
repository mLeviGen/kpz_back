import { ConnectionOptions } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

const extension = __filename.endsWith('.ts') ? 'ts' : 'js';
const runtimeDir = extension === 'ts' ? 'src' : 'dist';

const config: ConnectionOptions = {
  type: 'postgres',
  name: 'default',
  host: process.env.PG_HOST,
  port: Number(process.env.PG_PORT),
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  synchronize: false,
  logging: false,
  entities: [`${runtimeDir}/orm/entities/**/*.${extension}`],
  migrations: [`${runtimeDir}/orm/migrations/**/*.${extension}`],
  subscribers: [`${runtimeDir}/orm/subscriber/**/*.${extension}`],
  cli: {
    entitiesDir: 'src/orm/entities',
    migrationsDir: 'src/orm/migrations',
    subscribersDir: 'src/orm/subscriber',
  },
  namingStrategy: new SnakeNamingStrategy(),
};

export = config;
