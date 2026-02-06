export enum DatabaseType {
  POSTGRES = 'postgres',
  MONGODB = 'mongodb',
}

export interface DatabaseConfig {
  type: DatabaseType;
  name: string;
  description: string;
  orm: string;
  packages: string[];
  devPackages: string[];
  dockerImage: string;
  dockerPort: number;
  envVars: Record<string, string>;
}

export const DATABASES: Record<DatabaseType, DatabaseConfig> = {
  [DatabaseType.POSTGRES]: {
    type: DatabaseType.POSTGRES,
    name: 'PostgreSQL',
    description: 'PostgreSQL with TypeORM',
    orm: 'TypeORM',
    packages: ['@nestjs/typeorm', 'typeorm', 'pg'],
    devPackages: [],
    dockerImage: 'postgres:16-alpine',
    dockerPort: 5432,
    envVars: {
      DATABASE_HOST: 'localhost',
      DATABASE_PORT: '5432',
      DATABASE_USERNAME: 'postgres',
      DATABASE_PASSWORD: 'postgres',
      DATABASE_NAME: 'app_db',
    },
  },
  [DatabaseType.MONGODB]: {
    type: DatabaseType.MONGODB,
    name: 'MongoDB',
    description: 'MongoDB with Mongoose',
    orm: 'Mongoose',
    packages: ['@nestjs/mongoose', 'mongoose'],
    devPackages: [],
    dockerImage: 'mongo:7',
    dockerPort: 27017,
    envVars: {
      MONGODB_URI: 'mongodb://localhost:27017/app_db',
    },
  },
};

export function getDatabaseConfig(type: DatabaseType): DatabaseConfig {
  return DATABASES[type];
}
