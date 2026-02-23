import crypto from 'crypto';
import { parseStringPromise } from 'xml2js';

const MERCHANT_ID = process.env.ALBARAKA_MERCHANT_ID || '';
const TERMINAL_ID = process.env.ALBARAKA_TERMINAL_ID || '';
const POS_NET_ID = process.env.ALBARAKA_POS_NET_ID || '';
const API_URL = process.env.ALBARAKA_API_URL || '';
const GATE_3D_URL = process.env.ALBARAKA_3D_GATE_URL || '';
const STORE_KEY = process.env.ALBARAKA_STORE_KEY || '';

interface PaymentRequest {
    orderId: string;
    amount: number; // in TRY
    cardNumber: string;
    cardExpiry: string; // MMYY
    cardCvv: string;
    cardHolderName: string;
    customerIp: string;
    callbackUrl: string;
    installment?: number;
}

function generateHash(params: string[]): string {
    const hashStr = params.join('') + STORE_KEY;
    return crypto.createHash('sha256').update(hashStr).digest('base64');
}

export function initiate3DPayment(request: PaymentRequest): {
    formAction: string;
    formFields: Record<string, string>;
} {
    const amountStr = Math.round(request.amount * 100).toString(); // kuruş
    const installment = request.installment || 0;

    const hashData = generateHash([
        MERCHANT_ID,
        TERMINAL_ID,
        request.orderId,
        amountStr,
        request.callbackUrl,
    ]);

    const formFields: Record<string, string> = {
        MerchantId: MERCHANT_ID,
        TerminalId: TERMINAL_ID,
        PosNetId: POS_NET_ID,
        OrderId: request.orderId,
        Amount: amountStr,
        Currency: 'TL',
        InstallmentCount: installment.toString(),
        CardNo: request.cardNumber,
        ExpireDate: request.cardExpiry,
        Cvv: request.cardCvv,
        CardHolderName: request.cardHolderName,
        MacHash: hashData,
        TransactionType: 'Sale',
        MerchantReturnURL: request.callbackUrl,
        CustomerIPAddress: request.customerIp,
        Lang: 'tr',
    };

    return {
        formAction: GATE_3D_URL,
        formFields,
    };
}

interface PaymentCallbackData {
    [key: string]: string;
}

interface PaymentResult {
    success: boolean;
    orderId: string;
    transactionId?: string;
    errorMessage?: string;
    authCode?: string;
}

export async function verify3DCallback(callbackData: PaymentCallbackData): Promise<PaymentResult> {
    const mdStatus = callbackData.MdStatus || callbackData.mdStatus || '';
    const orderId = callbackData.OrderId || callbackData.orderId || '';

    // 3D verification status check
    if (!['1', '2', '3', '4'].includes(mdStatus)) {
        return {
            success: false,
            orderId,
            errorMessage: '3D Secure doğrulaması başarısız oldu.',
        };
    }

    // Process the actual payment via SOAP/XML
    try {
        const xmlBody = `<?xml version="1.0" encoding="utf-8"?>
    <posnetRequest>
      <mid>${MERCHANT_ID}</mid>
      <tid>${TERMINAL_ID}</tid>
      <tranDateRequired>1</tranDateRequired>
      <sale>
        <orderID>${orderId}</orderID>
        <amount>${callbackData.Amount || callbackData.amount || '0'}</amount>
        <currencyCode>TL</currencyCode>
        <installment>${callbackData.InstallmentCount || '00'}</installment>
        <XID>${callbackData.Xid || callbackData.xid || ''}</XID>
      </sale>
    </posnetRequest>`;

        const response = await fetch(`${API_URL}/servlet/PosnetService`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/xml' },
            body: xmlBody,
        });

        const responseText = await response.text();
        const result = await parseStringPromise(responseText);

        const approved = result?.posnetResponse?.approved?.[0] === '1';

        if (approved) {
            return {
                success: true,
                orderId,
                transactionId: result?.posnetResponse?.hostlogkey?.[0] || '',
                authCode: result?.posnetResponse?.authCode?.[0] || '',
            };
        }

        return {
            success: false,
            orderId,
            errorMessage: result?.posnetResponse?.respText?.[0] || 'Ödeme işlemi başarısız oldu.',
        };
    } catch (error) {
        console.error('Albaraka payment processing error:', error);
        return {
            success: false,
            orderId,
            errorMessage: 'Ödeme işlemi sırasında bir hata oluştu.',
        };
    }
}
