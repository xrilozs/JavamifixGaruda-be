import { Table, Column, Model, DataType, PrimaryKey, CreatedAt, UpdatedAt } from 'sequelize-typescript';
import { CustomerModel } from './CustomersModel';

export enum EsimRedemptionStatus {
  ON_PROCESSING = 'on processing',
  ACTIVE = 'active',
  EXPIRED = 'expired',
  USED = 'used',
}

@Table({
  tableName: 'esim_redemptions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    { fields: ['customer_id'] },
    { fields: ['iccid'] },
  ]
})
export class EsimRedemptionModel extends Model {
  @PrimaryKey
  @Column({
    type: DataType.UUID,
  })
  id!: string;

  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  customer_id!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  order_id!: string;


  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  client_order_no!: string;


  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  iccid?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  activation_id?: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  quota_mb?: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  remaining_mb?: number;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  sku!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  network?: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  expiry_date?: string;

  @Column({
    type: DataType.ENUM(...Object.values(EsimRedemptionStatus)),
    allowNull: false,
  })
  status!: EsimRedemptionStatus;

  @CreatedAt
  created_at!: Date;

  @UpdatedAt
  updated_at!: Date;

  customer?: CustomerModel;
  order_plan?: string;

  // Constructor like DynamoDB
  constructor(values?: Partial<EsimRedemptionModel>) {
    super();
    if (values) {
      Object.assign(this, values);
    }
  }
}
