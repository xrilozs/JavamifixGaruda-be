import { CustomerModel } from './CustomersModel';
import { EsimRedemptionModel } from './EsimRedemptionsModel';

export function initializeAssociations() {
  CustomerModel.hasMany(EsimRedemptionModel, { 
    foreignKey: 'customer_id', 
    sourceKey: 'id' 
  });

  EsimRedemptionModel.belongsTo(CustomerModel, { 
    foreignKey: 'customer_id', 
    targetKey: 'id',
    as: 'customer'
  });
}

export {
  CustomerModel,
  EsimRedemptionModel
};
