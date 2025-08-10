export interface WebhookResponseModel {
    status: string;
    message: string;
}

export interface WebhookLoginResponseModel extends WebhookResponseModel {
    results: {
        auth: WebhookLoginAuthResponseModel;
        account_detail: WebhookLoginAccountDetailResponseModel;
    }
}

export interface WebhookLoginAuthResponseModel {
    client_id: string;
    token_expired_date: string;
    token: string;
    generated_at: string;
}

export interface WebhookLoginAccountDetailResponseModel {
    name: string;
    email: string;
    type_account: string;
    id: string;
}

export interface WebhookOrderResponseModel extends WebhookResponseModel {
    results: {
        id: number;
        client_id: number;
        total_price: string;
        currency: string;
        status: string;
        ordered_at: string;
        completed_at: string;
        payment_txn_id: string;
        note: string;
        created_at: string;
        updated_at: string;
        order_id: string;
        client_order_no: string;
        is_payment_with_invoice: string;
    }
}
export interface WebhookQuotaResponseModel extends WebhookResponseModel {
    result: {
        request_id: string;
        plan_order_status: string;
        product_name: string;
        start_date: string;
        end_date: string;
        total_usage: string;
        total_usage_unit: string;
        total_quota: string;
        total_quota_unit: string;
    }
}

export interface WebhookEmailResponseModel extends WebhookResponseModel {
    results: Record<string, any>;
}