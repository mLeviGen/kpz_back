import { ConnectionOptions } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

const extension = __filename.endsWith('.ts') ? 'ts' : 'js';
const runtimeDir = extension === 'ts' ? 'src' : 'dist';

const configSeed: ConnectionOptions = {
  type: 'postgres',
  host: process.env.PG_HOST,
  port: Number(process.env.PG_PORT),
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  synchronize: false,
  logging: false,
  entities: [`${runtimeDir}/orm/entities/**/*.${extension}`],
  migrations: [`${runtimeDir}/orm/seeds/**/*.${extension}`],
  cli: {
    migrationsDir: 'src/orm/seeds',
  },
  namingStrategy: new SnakeNamingStrategy(),
};

export = configSeed;
