// In CustomersModel.ts
import { Table, Column, Model, DataType, PrimaryKey, CreatedAt, UpdatedAt } from 'sequelize-typescript';

@Table({
  tableName: 'customers',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    { fields: ['email'] },
    { fields: ['pnr'] },
  ]
})
export class CustomerModel extends Model {
  @PrimaryKey
  @Column({
    type: DataType.UUID,
  })
  id!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    unique: true,
  })
  email!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  phone!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  pnr!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  urlcallback!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  sku?: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  provider?: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  webhook_token?: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  webhook_token_date?: string;

  @CreatedAt
  created_at!: Date;

  @UpdatedAt
  updated_at!: Date;

  // Constructor like DynamoDB
  constructor(values?: Partial<CustomerModel>) {
    super();
    if (values) {
      Object.assign(this, values);
    }
  }
}

export interface CustomerEsimRedemptionRequest {
  email: string;
  phone: string;
  pnr: string;
}
