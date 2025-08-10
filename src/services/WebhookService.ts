import axios from 'axios';
import { WebhookEmailRequestModel, WebhookLoginRequestModel, WebhookOrderRequestModel, WebhookQuotaRequestModel } from '@/models/WebhookRequestModel';
import { WebhookEmailResponseModel, WebhookLoginResponseModel, WebhookOrderResponseModel, WebhookQuotaResponseModel } from '@/models/WebhookResponseModel';

const webhookApi = axios.create({
  timeout: parseInt(process.env.WEBHOOK_TIMEOUT || '30000'),
  headers: {
    'Content-Type': 'application/json',
  },
});

webhookApi.interceptors.request.use(
  (config) => {
    console.log(`[Webhook Request] ${config.method?.toUpperCase()} ${config.url}`, {
      timeout: config.timeout,
      data: config.data
    });
    return config;
  },
  (error) => {
    console.error('[Webhook Request Error]', error);
    return Promise.reject(error);
  }
);

webhookApi.interceptors.response.use(
  (response) => {
    console.log(`[Webhook Response] ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    if (error.code === 'ECONNABORTED' && error.message.includes('timeout')) {
      console.error(`[Webhook Timeout] Request to ${error.config?.url} timed out after ${error.config?.timeout}ms`);
    } else {
      console.error('[Webhook Response Error]', {
        url: error.config?.url,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
    }
    return Promise.reject(error);
  }
);

async function executeWebhookWithTiming<T>(
  functionName: string,
  webhookCall: () => Promise<any>
): Promise<T | null> {
  const startTime = Date.now();
  console.log(`[${functionName}] Started at ${new Date().toISOString()}`);
  
  try {
    const response = await webhookCall();
    const endTime = Date.now();
    const duration = endTime - startTime;
    console.log(`[${functionName}] Completed at ${new Date().toISOString()} - Duration: ${duration}ms`);
    return response.data;
  } catch (error) {
    const endTime = Date.now();
    const duration = endTime - startTime;
    console.error(`[${functionName}] Failed at ${new Date().toISOString()} - Duration: ${duration}ms`, error);
    return null;
  }
}

export async function createLoginWebhook(data: WebhookLoginRequestModel): Promise<WebhookLoginResponseModel | null> {
  return executeWebhookWithTiming<WebhookLoginResponseModel>(
    'createLoginWebhook',
    () => webhookApi.post(`${process.env.WEBHOOK_BASE_URL}/5c303cae-0603-4123-a13b-b8086651994e`, data)
  );
}

export async function createOrderWebhook(data: WebhookOrderRequestModel, token: string): Promise<WebhookOrderResponseModel | null> {
  return executeWebhookWithTiming<WebhookOrderResponseModel>(
    'createOrderWebhook',
    () => webhookApi.post(`${process.env.WEBHOOK_BASE_URL}/dc5c1f2e-d1b0-469a-96f9-200c85369141`, data, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
  );
}

export async function getQuotaWebhook(data: WebhookQuotaRequestModel, token: string): Promise<WebhookQuotaResponseModel | null> {
  return executeWebhookWithTiming<WebhookQuotaResponseModel>(
    'getQuotaWebhook',
    () => webhookApi.post(`${process.env.WEBHOOK_BASE_URL}/dc04fd14-7cd9-42f6-9ae8-9b1e63369db4`, data, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
  );
}

export async function createEmailWebhook(data: WebhookEmailRequestModel, token: string): Promise<WebhookEmailResponseModel | null> {
  return executeWebhookWithTiming<WebhookEmailResponseModel>(
    'createEmailWebhook',
    () => webhookApi.post(`${process.env.WEBHOOK_BASE_URL}/f98df070-222c-4cb7-a722-ac10656ea4ee`, data, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
  );
}