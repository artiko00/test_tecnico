import { Model } from 'sequelize-typescript';

export type MockRepository<T extends Model> = {
  create: jest.Mock;
  findOne: jest.Mock;
  findAll: jest.Mock;
  findByPk: jest.Mock;
  findAndCountAll: jest.Mock;
  update: jest.Mock;
  destroy: jest.Mock;
  count: jest.Mock;
  bulkCreate: jest.Mock;
};

export function createMockRepository<T extends Model>(): MockRepository<T> {
  return {
    create: jest.fn(),
    findOne: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn(),
    findAndCountAll: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    count: jest.fn(),
    bulkCreate: jest.fn(),
  };
}

export function createMockInstance<T extends Record<string, any>>(
  initialData: T,
): T & {
  update: jest.Mock;
  destroy: jest.Mock;
  restore: jest.Mock;
  reload: jest.Mock;
  save: jest.Mock;
} {
  const instance = { ...initialData };

  return {
    ...instance,
    update: jest.fn().mockImplementation(async (updateData) => {
      Object.assign(instance, updateData);
      return instance;
    }),
    destroy: jest.fn().mockResolvedValue(undefined),
    restore: jest.fn().mockImplementation(async () => {
      (instance as any).deletedAt = null;
      return instance;
    }),
    reload: jest.fn().mockResolvedValue(instance),
    save: jest.fn().mockResolvedValue(instance),
  };
}
