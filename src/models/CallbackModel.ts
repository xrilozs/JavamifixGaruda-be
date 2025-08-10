export interface EsimRedemptionCallbackModel {
    event: string;
    data: {
        orderId: string;
        clientWebhookUrl: string;
        productName: string;
        sku: string;
        customerName: string;
        customerPhone: string;
        email: string;
        clientOrderId: string;
        activationId: Array<{
            iccid: string;
            apn: string;
            smdp: string;
            activationCode: string;
            qrCodeContent: string;
        }>;
        status: string;
        startDate: string;
        endDate: string;
        createdAt: string;
        updatedAt: string;
    }
}