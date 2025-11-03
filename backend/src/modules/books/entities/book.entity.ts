import {
  Table,
  Column,
  Model,
  DataType,
  Index,
} from 'sequelize-typescript';

@Table({
  tableName: 'books',
  timestamps: true,
  paranoid: true, 
})
export class Book extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @Index
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  titulo: string;

  @Index
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  autor: string;

  @Index
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  editorial: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0,
    },
  })
  precio: number;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  disponibilidad: boolean;

  @Index
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  genero: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  imagen_url: string | null;

}
