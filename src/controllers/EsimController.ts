import { CustomRequest, CustomResponse, CustomNextFunction } from '@/models/BasicResponse';
import EsimRedemptionsRepository from '@/repositories/EsimRedemptionsRepository';
import CustomersRepository from '@/repositories/CustomersRepository';
import { EsimRedemptionModel, EsimRedemptionStatus } from '@/models/EsimRedemptionsModel';
import { Response } from '@/models/BasicResponse';
import { checkParamByKeys, normalizeEmail, isValidEmail } from '@/helpers/common';
import { CustomerEsimRedemptionRequest, CustomerModel } from '@/models/CustomersModel';
import { createEmailWebhook, createLoginWebhook, createOrderWebhook, getQuotaWebhook } from '@/services/WebhookService';
import { WebhookEmailRequestModel, WebhookLoginRequestModel, WebhookOrderRequestModel, WebhookQuotaRequestModel } from '@/models/WebhookRequestModel';
import moment from 'moment';
import { EsimRedemptionCallbackModel } from '@/models/CallbackModel';

/**
 * Create esim redemption
 * @url /esim/redemption
 * @method POST
 * @body {
 *  email: string,
 *  phone: string,
 *  pnr: string,
 * }
 */
export async function createEsimRedemption(
  req: CustomRequest,
  res: CustomResponse,
  _next: CustomNextFunction
): Promise<void> {
  console.log("[POST] /esim/redemption - Request received to create esim redemption");
  const body = req.body as CustomerEsimRedemptionRequest;
  
  //check payload request
  if (!checkParamByKeys(body, ['email', 'phone', 'pnr'])) {
    console.log("[POST] /esim/redemption - Invalid request body", body);
    const response = new Response(400, "Invalid request body", null);
    return response.setResponse(res);
  }
  const { email, phone, pnr } = body;
  
  // Validate email and normalize email
  if (!isValidEmail(email)) {
    console.log("[POST] /esim/redemption - Invalid email format", email);
    const response = new Response(400, "Invalid email format", null);
    return response.setResponse(res);
  }
  const normalizedEmail = normalizeEmail(email);
  console.log("[POST] /esim/redemption - Original email:", email, "Normalized:", normalizedEmail);
  
  // Check if normalized email or pnr already used
  const customer = await CustomersRepository.getCustomerByIndex(normalizedEmail, pnr);
  if (customer) {
    console.log("[POST] /esim/redemption - Email or PNR already used!", normalizedEmail, pnr);
    const response = new Response(400, "Email or PNR already used!", null);
    return response.setResponse(res);
  }

  // Webhook login
  const webhookLoginReq: WebhookLoginRequestModel = {
    email: process.env.WEBHOOK_EMAIL || '',
    password: process.env.WEBHOOK_PASSWORD || '',
  };
  const webhookLoginRes = await createLoginWebhook(webhookLoginReq);
  if(!webhookLoginRes) {
    console.log("[POST] /esim/redemption - Webhook login failed!", webhookLoginReq);
    const response = new Response(500, "Webhook login failed!", null);
    return response.setResponse(res);
  }
  const {auth} = webhookLoginRes.results;

  // Insert customer
  const customerReq: CustomerModel = new CustomerModel({
    email: normalizedEmail,
    phone: phone,
    pnr: pnr,
    urlcallback: `${process.env.BASE_URL}/esim/callback`,
    sku: process.env.DEFAULT_PRODUCT_SKU || 'ESIM_Japan_DAILY1GB_1D',
    webhook_token: auth.token,
    webhook_token_date: moment().format("YYYY-MM-DD")
  });
  console.log("[POST] /esim/redemption - Customer request", customerReq);
  const upsertCustomerResponse = await CustomersRepository.upsertCustomer(customerReq);
  if (!upsertCustomerResponse) {
    console.log("[POST] /esim/redemption - Customer creation failed!");
    const response = new Response(500, "Esim redemption failed!", null);
    return response.setResponse(res);
  }
  const {customerRes} = upsertCustomerResponse;
  
  // Get esim redemption count
  const esimRedemptionCount = await EsimRedemptionsRepository.countEsimRedemptions();
  const requestId           = esimRedemptionCount + 1;  

  // Webhook order
  let clientOrderNoPrefix = process.env.CLIENT_ORDER_NO_PREFIX || "";
  let clientOrderNo       = `${clientOrderNoPrefix}${pnr}`;
  const webhookOrderReq: WebhookOrderRequestModel = {
    request_id: requestId,
    client_order_no: clientOrderNo,
    order_type: process.env.ORDER_TYPE || 'invoice',
    item_carts: [
      {
        email: email,
        sku: process.env.DEFAULT_PRODUCT_SKU || 'ESIM_Japan_DAILY1GB_1D',
        start_date: moment().format('YYYY-MM-DD'),
        end_date: moment().format('YYYY-MM-DD'),
        qty: 1,
      },
    ],
  }
  console.log("[POST] /esim/redemption - Webhook order request", webhookOrderReq);
  const webhookOrderRes = await createOrderWebhook(webhookOrderReq, auth.token);
  if (!webhookOrderRes) {
    console.log("[POST] /esim/redemption - Webhook order creation failed!");
    const response = new Response(500, "Webhook order creation failed!", null);
    return response.setResponse(res);
  }

  // save esim redemption
  const esimRedemption: EsimRedemptionModel = new EsimRedemptionModel({
    order_id: webhookOrderRes.results.order_id,
    client_order_no: clientOrderNo,
    customer_id: customerRes.id,
    sku: process.env.DEFAULT_PRODUCT_SKU || 'ESIM_Japan_DAILY1GB_1D',
    status: EsimRedemptionStatus.ON_PROCESSING,
  });
  const esimRedemptionRes = await EsimRedemptionsRepository.upsertEsimRedemption(esimRedemption);
  if (!esimRedemptionRes) {
    console.log("[POST] /esim/redemption - Esim redemption creation failed!", esimRedemption);
    const response = new Response(500, "Esim redemption creation failed!", null);
    return response.setResponse(res);
  }

  console.log("[POST] /esim/redemption - Esim redemption created successfully!", customerRes);
  const response = new Response(200, "Your data has been saved successfully!", customerRes);
  return response.setResponse(res);
}

/**
 * Get esim quota
 * @url /esim/quota
 * @method GET
 * @query {
 *  iccid: string,
 * }
 */
export async function getEsimQuota(
  req: CustomRequest,
  res: CustomResponse,
  _next: CustomNextFunction
): Promise<void> {
  console.log("[GET] /esim/quota - Request received to get esim quota");
  const query = req.query as { iccid: string };
  
  // check query params
  if (!checkParamByKeys(query, ['iccid'])) {
    console.log("[GET] /esim/quota - Invalid Query Params", query);
    const response = new Response(400, "Invalid Query Params", query);
    return response.setResponse(res);
  }
  const { iccid } = query;
  console.log("[GET] /esim/quota - Query Params", query);

  // Get esim redemption
  const esimRedemption: EsimRedemptionModel | null = await EsimRedemptionsRepository.getEsimRedemptionByIccid(iccid);
  if (!esimRedemption) {
    console.log("[GET] /esim/quota - Esim redemption not found!", iccid);
    const response = new Response(400, "Esim not found!", null);
    return response.setResponse(res);
  }
  if (esimRedemption.status !== EsimRedemptionStatus.ACTIVE) {
    console.log("[GET] /esim/quota - Esim status is not active!", esimRedemption.status);
    const response = new Response(400, `Esim status ${esimRedemption.status}!`, null);
    return response.setResponse(res);
  }

  // Get customer
  const customer = await CustomersRepository.getCustomerById(esimRedemption.customer_id);
  if (!customer) {
    console.log("[GET] /esim/quota - Customer not found!", esimRedemption.customer_id);
    const response = new Response(400, "Customer not found!", null);
    return response.setResponse(res);
  }

  // Webhook login
  let webhookToken = customer.webhook_token;
  if(!webhookToken){
    console.log("[GET] /esim/quota - Webhook token not found!", customer.id);
    const response = new Response(400, "Webhook token not found!", null);
    return response.setResponse(res);
  }else if(customer.webhook_token_date !== moment().format("YYYY-MM-DD")){
    // Webhook login
    const webhookLoginReq: WebhookLoginRequestModel = {
      email: process.env.WEBHOOK_EMAIL || '',
      password: process.env.WEBHOOK_PASSWORD || '',
    };
    const webhookLoginRes = await createLoginWebhook(webhookLoginReq);
    if(!webhookLoginRes) {
      console.log("[GET] /esim/quota - Webhook login failed!", webhookLoginReq);
      const response = new Response(500, "Webhook login failed!", null);
      return response.setResponse(res);
    }
    const {auth} = webhookLoginRes.results;
    webhookToken = auth.token;

    // update customer
    customer.webhook_token = webhookToken;
    customer.webhook_token_date = moment().format("YYYY-MM-DD");
    await CustomersRepository.upsertCustomer(customer);
  }

  // Get esim quota
  const webhookQuotaReq: WebhookQuotaRequestModel = {
    iccid: iccid,
  };
  const webhookQuotaRes = await getQuotaWebhook(webhookQuotaReq, webhookToken);
  if (!webhookQuotaRes) {
    console.log("[GET] /esim/quota - Webhook quota retrieval failed!", iccid);
    const response = new Response(500, "Webhook quota retrieval failed!", null);
    return response.setResponse(res);
  }

  // update esim redemption
  esimRedemption.quota_mb = parseInt(webhookQuotaRes.result.total_quota);
  esimRedemption.remaining_mb = parseInt(webhookQuotaRes.result.total_quota) - parseInt(webhookQuotaRes.result.total_usage);
  const esimRedemptionRes = await EsimRedemptionsRepository.upsertEsimRedemption(esimRedemption);
  if (!esimRedemptionRes) {
    console.log("[GET] /esim/quota - Esim redemption update failed!", esimRedemption);
  }

  const esimRedemptionData = esimRedemption?.toJSON ? esimRedemption.toJSON() : esimRedemption;
  if ((esimRedemption as any).customer) {
    esimRedemptionData.customer = (esimRedemption as any).customer.toJSON ? 
      (esimRedemption as any).customer.toJSON() : 
      (esimRedemption as any).customer;
  }
  esimRedemptionData.order_plan = process.env.DEFAULT_ORDER_PLAN || "Free eSIM by Garuda x JavaMifi";
  
  const response = new Response(200, "Esim quota fetched successfully!", esimRedemptionData);
  return response.setResponse(res);
}

/**
 * Esim redemption callback
 * @url /esim/callback
 * @method POST
 * @body EsimRedemptionCallbackModel
 */
export async function esimCallback(
  req: CustomRequest,
  res: CustomResponse,
  _next: CustomNextFunction
): Promise<void> {
  // Check payload request
  console.log("[POST] /esim/callback - Request received to create esim redemption");
  const body    = req.body as EsimRedemptionCallbackModel;
  const {data}  = body;
  if(!data){
    console.log("[POST] /esim/callback - Data is empty!", body);
    const response = new Response(400, "Data is empty!", null);
    return response.setResponse(res);
  }
  const {activationId}  = data;
  console.log("[POST] /esim/callback - Activation ID", activationId);

  //check status
  if(data.status !== "success"){
    console.log("[POST] /esim/callback - Esim redemption status is not success!", data);
    const response = new Response(200, "Esim redemption status is not success!", data);
    return response.setResponse(res);
  }

  // Get customer
  const customer = await CustomersRepository.getCustomerByIndex(data.email);
  if (!customer) {
    console.log("[POST] /esim/callback - Customer not found!", data.email);
    const response = new Response(400, "Customer not found!", null);
    return response.setResponse(res);
  }

  // Get esim redemption
  let esimRedemption: EsimRedemptionModel | null = await EsimRedemptionsRepository.getEsimRedemptionByCustomerId(customer.id);
  if (!esimRedemption) {
    console.log("[POST] /esim/callback - Esim redemption not found!", customer.id);
    const response = new Response(400, "Esim redemption not found!", null);
    return response.setResponse(res);
  }

  // update esim redemption
  esimRedemption.activation_id  = JSON.stringify(activationId[0]);
  esimRedemption.iccid          = activationId[0].iccid;
  esimRedemption.status         = EsimRedemptionStatus.ACTIVE;
  const esimRedemptionRes = await EsimRedemptionsRepository.upsertEsimRedemption(esimRedemption);
  if (!esimRedemptionRes) {
    console.log("[POST] /esim/callback - Esim redemption creation failed!", esimRedemption);
    const response = new Response(500, "Esim redemption creation failed!", null);
    return response.setResponse(res);
  }
  const {esimRedemptionResult} = esimRedemptionRes;

  let webhookToken = customer.webhook_token;
  if(!webhookToken){
    console.log("[POST] /esim/callback - Webhook token not found!", customer.id);
    const response = new Response(400, "Webhook token not found!", null);
    return response.setResponse(res);
  }else if(customer.webhook_token_date !== moment().format("YYYY-MM-DD")){
    // Webhook login
    const webhookLoginReq: WebhookLoginRequestModel = {
      email: process.env.WEBHOOK_EMAIL || '',
      password: process.env.WEBHOOK_PASSWORD || '',
    };
    const webhookLoginRes = await createLoginWebhook(webhookLoginReq);
    if(!webhookLoginRes) {
      console.log("[POST] /esim/callback - Webhook login failed!", webhookLoginReq);
      const response = new Response(500, "Webhook login failed!", null);
      return response.setResponse(res);
    }
    const {auth} = webhookLoginRes.results;
    webhookToken = auth.token;

    // update customer
    customer.webhook_token = webhookToken;
    customer.webhook_token_date = moment().format("YYYY-MM-DD");
    await CustomersRepository.upsertCustomer(customer);
  }

  // Webhook email
  let clientOrderNoPrefix = process.env.CLIENT_ORDER_NO_PREFIX || "";
  let clientOrderNo       = `${clientOrderNoPrefix}${customer.pnr}`;
  const webhookEmailReq: WebhookEmailRequestModel = {
    customer_email: data.email,
    customer_name: "",
    bussines_unit: process.env.BUSINESS_UNIT || 'JAVAMIFIxGARUDA',
    orderNo: clientOrderNo,
    order_plan: process.env.DEFAULT_ORDER_PLAN || "Free eSIM by Garuda x JavaMifi",
    qrcode: activationId[0].qrCodeContent,  
    iccid: activationId[0].iccid,
    apn: activationId[0].apn,
    smdp_address: activationId[0].smdp,
    activation_code: activationId[0].activationCode,
    sku: customer.sku || process.env.DEFAULT_PRODUCT_SKU || 'ESIM_Japan_DAILY1GB_1D',
  };
  const webhookEmailRes = await createEmailWebhook(webhookEmailReq, webhookToken);
  if (!webhookEmailRes) {
    console.log("[POST] /esim/callback - Webhook email creation failed!", webhookEmailReq);
    const response = new Response(500, "Webhook email creation failed!", null);
    return response.setResponse(res);
  }
  
  console.log("[POST] /esim/callback - Esim redemption created successfully!", esimRedemptionResult);
  const response = new Response(200, "Esim redemption created successfully!", esimRedemptionResult);
  return response.setResponse(res);
}