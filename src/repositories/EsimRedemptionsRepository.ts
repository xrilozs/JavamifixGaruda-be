import { EsimRedemptionModel } from '@/models/EsimRedemptionsModel';
import { CustomerModel } from '@/models/CustomersModel';

export async function countEsimRedemptions(): Promise<number> {
  return await EsimRedemptionModel.count();
}

export async function getEsimRedemptions(pageNumber: number = 0, pageSize: number = 10): Promise<EsimRedemptionModel[]> {
  const offset = parseInt((pageNumber * pageSize).toString());
  return await EsimRedemptionModel.findAll({
    offset: offset,
    limit: parseInt(pageSize.toString()),
    order: [['createdAt', 'DESC']],
  });
}

export async function getEsimRedemptionById(id: string): Promise<EsimRedemptionModel | null> {
  return await EsimRedemptionModel.findOne({
    where: {
      id: id,
    },
  });
}

export async function getEsimRedemptionByCustomerId(customerId: string): Promise<EsimRedemptionModel | null> {
  return await EsimRedemptionModel.findOne({
    where: {
      customer_id: customerId,
    },
  });
}

export async function getEsimRedemptionByIccid(iccid: string): Promise<EsimRedemptionModel | null> {
  return await EsimRedemptionModel.findOne({
    where: {
      iccid: iccid,
    },
    include: [
      {
        model: CustomerModel,
        as: 'customer',
      },
    ],
  });
}

export async function upsertEsimRedemption(esimRedemption: Partial<EsimRedemptionModel>): Promise<{esimRedemptionResult: EsimRedemptionModel, created: boolean | null} | null> {
  try {
    const [esimRedemptionResult, created] = await EsimRedemptionModel.upsert(esimRedemption);
    console.log(`${created ? 'Created' : 'Updated'} esimRedemption: ${esimRedemptionResult.id}`);
    return {esimRedemptionResult, created};
  } catch (error) {
    console.error('EsimRedemption creation failed!', error);
    return null;
  }
}

export default {
  countEsimRedemptions,
  getEsimRedemptions,
  getEsimRedemptionById,
  getEsimRedemptionByCustomerId,
  getEsimRedemptionByIccid,
  upsertEsimRedemption,
}; 