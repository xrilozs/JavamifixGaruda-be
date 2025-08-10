import { Op } from 'sequelize';
import { CustomerModel } from '@/models/CoreModel';
import { isNullOrUndefined } from '@/helpers/common';

export async function getCustomers(pageNumber: number = 0, pageSize: number = 10, search: string = ''): Promise<CustomerModel[]> {
  const offset = parseInt((pageNumber * pageSize).toString());
  return await CustomerModel.findAll({
    offset: offset,
    limit: parseInt(pageSize.toString()),
    where: {
      [Op.or]: [
        { email: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
        { pnr: { [Op.like]: `%${search}%` } },
      ],
    },
  });
}

export async function getCustomerById(id: string): Promise<CustomerModel | null> {
  return await CustomerModel.findByPk(id);
}

export async function getCustomerByIndex(email?: string, pnr?: string): Promise<CustomerModel | null> {
  if (isNullOrUndefined(email) && isNullOrUndefined(pnr)) {
    return null;
  }

  let where: any = {};
  if(email && pnr) {
    where[Op.or] = [
      { email: email },
      { pnr: pnr },
    ];
  }else if (email) {
    where.email = email;
  }else if (pnr) {
    where.pnr = pnr;
  }

  return await CustomerModel.findOne({
    where: where,
  });
}

export async function upsertCustomer(customer: Partial<CustomerModel>): Promise<{customerRes: CustomerModel, created: boolean | null} | null> {
  try {
    const [customerRes, created] = await CustomerModel.upsert(customer);
    console.log(`${created ? 'Created' : 'Updated'} customer: ${customerRes.id}`);
    return {customerRes, created};
  } catch (error) {
    console.error('Customer upsert failed!', error);
    return null;
  }
}

export default {
  getCustomers,
  getCustomerById,
  getCustomerByIndex,
  upsertCustomer,
}; 