export interface WebhookLoginRequestModel {
    email: string;
    password: string;
}

export interface WebhookOrderRequestModel {
    request_id: number;
    client_order_no: string;
    order_type: string;
    item_carts: Array<WebhookOrderRequestItemCartModel>;
}

export interface WebhookOrderRequestItemCartModel {
    email: string;
    sku: string;
    start_date: string;
    end_date: string;
    qty: number;
}

export interface WebhookQuotaRequestModel {
    iccid: string;
}

export interface WebhookEmailRequestModel {
    customer_email: string;
    customer_name: string;
    bussines_unit: string;
    orderNo: string;
    order_plan: string;
    qrcode: string;
    iccid: string;
    apn: string;
    smdp_address: string;
    activation_code: string;
    sku: string;
}