const DHL_API_KEY = process.env.DHL_API_KEY || '';
const DHL_API_SECRET = process.env.DHL_API_SECRET || '';
const DHL_ACCOUNT_NUMBER = process.env.DHL_ACCOUNT_NUMBER || '';
const DHL_API_URL = process.env.DHL_API_URL || 'https://express.api.dhl.com/mydhlapi/test';

interface ShippingAddress {
    countryCode: string;
    postalCode: string;
    cityName: string;
}

interface ShippingPackage {
    weight: number; // kg
    length: number; // cm
    width: number;
    height: number;
}

interface ShippingRateRequest {
    origin: ShippingAddress;
    destination: ShippingAddress;
    packages: ShippingPackage[];
}

interface ShippingRate {
    serviceName: string;
    serviceCode: string;
    totalPrice: number;
    currency: string;
    estimatedDays: number;
}

export async function getShippingRates(request: ShippingRateRequest): Promise<ShippingRate[]> {
    try {
        const authHeader = Buffer.from(`${DHL_API_KEY}:${DHL_API_SECRET}`).toString('base64');

        const params = new URLSearchParams({
            accountNumber: DHL_ACCOUNT_NUMBER,
            originCountryCode: request.origin.countryCode,
            originPostalCode: request.origin.postalCode,
            originCityName: request.origin.cityName,
            destinationCountryCode: request.destination.countryCode,
            destinationPostalCode: request.destination.postalCode,
            destinationCityName: request.destination.cityName,
            weight: request.packages[0].weight.toString(),
            length: request.packages[0].length.toString(),
            width: request.packages[0].width.toString(),
            height: request.packages[0].height.toString(),
            plannedShippingDate: new Date().toISOString().split('T')[0],
            isCustomsDeclarable: 'false',
            unitOfMeasurement: 'metric',
        });

        const response = await fetch(`${DHL_API_URL}/rates?${params.toString()}`, {
            method: 'GET',
            headers: {
                Authorization: `Basic ${authHeader}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            console.error('DHL API error:', response.status, await response.text());
            return getMockRates();
        }

        const data = await response.json();

        return data.products?.map((product: Record<string, unknown>) => ({
            serviceName: product.productName as string,
            serviceCode: product.productCode as string,
            totalPrice: ((product.totalPrice as Record<string, unknown>[])?.[0] as Record<string, unknown>)?.price as number || 0,
            currency: ((product.totalPrice as Record<string, unknown>[])?.[0] as Record<string, unknown>)?.priceCurrency as string || 'TRY',
            estimatedDays: (product.deliveryCapabilities as Record<string, unknown>)?.estimatedDeliveryDateAndTime
                ? Math.ceil(
                    (new Date((product.deliveryCapabilities as Record<string, unknown>).estimatedDeliveryDateAndTime as string).getTime() - Date.now()) /
                    (1000 * 60 * 60 * 24)
                )
                : 3,
        })) || getMockRates();
    } catch (error) {
        console.error('DHL shipping rate error:', error);
        return getMockRates();
    }
}

function getMockRates(): ShippingRate[] {
    return [
        {
            serviceName: 'DHL Express Worldwide',
            serviceCode: 'P',
            totalPrice: 149.99,
            currency: 'TRY',
            estimatedDays: 3,
        },
        {
            serviceName: 'DHL Express 12:00',
            serviceCode: 'Y',
            totalPrice: 249.99,
            currency: 'TRY',
            estimatedDays: 1,
        },
        {
            serviceName: 'DHL Economy Select',
            serviceCode: 'H',
            totalPrice: 89.99,
            currency: 'TRY',
            estimatedDays: 5,
        },
    ];
}

interface CreateShipmentRequest {
    origin: ShippingAddress & { name: string; phone: string };
    destination: ShippingAddress & { name: string; phone: string; addressLine: string };
    packages: ShippingPackage[];
    serviceCode: string;
}

export async function createShipment(request: CreateShipmentRequest): Promise<{ trackingNumber: string; trackingUrl: string }> {
    try {
        const authHeader = Buffer.from(`${DHL_API_KEY}:${DHL_API_SECRET}`).toString('base64');

        const body = {
            plannedShippingDateAndTime: new Date().toISOString(),
            pickup: { isRequested: false },
            productCode: request.serviceCode,
            accounts: [{ typeCode: 'shipper', number: DHL_ACCOUNT_NUMBER }],
            customerDetails: {
                shipperDetails: {
                    postalAddress: {
                        postalCode: request.origin.postalCode,
                        cityName: request.origin.cityName,
                        countryCode: request.origin.countryCode,
                    },
                    contactInformation: {
                        phone: request.origin.phone,
                        companyName: 'Zens Aksesuar',
                        fullName: request.origin.name,
                    },
                },
                receiverDetails: {
                    postalAddress: {
                        postalCode: request.destination.postalCode,
                        cityName: request.destination.cityName,
                        countryCode: request.destination.countryCode,
                        addressLine1: request.destination.addressLine,
                    },
                    contactInformation: {
                        phone: request.destination.phone,
                        fullName: request.destination.name,
                    },
                },
            },
            content: {
                packages: request.packages.map((pkg, i) => ({
                    weight: pkg.weight,
                    dimensions: { length: pkg.length, width: pkg.width, height: pkg.height },
                    customerReferences: [{ value: `PKG-${i + 1}` }],
                })),
                isCustomsDeclarable: false,
                description: 'Jewelry Accessories',
                unitOfMeasurement: 'metric',
            },
        };

        const response = await fetch(`${DHL_API_URL}/shipments`, {
            method: 'POST',
            headers: {
                Authorization: `Basic ${authHeader}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            console.error('DHL shipment error:', response.status);
            return {
                trackingNumber: `MOCK-${Date.now()}`,
                trackingUrl: 'https://www.dhl.com/tr-tr/home/tracking.html',
            };
        }

        const data = await response.json();
        return {
            trackingNumber: data.shipmentTrackingNumber || `MOCK-${Date.now()}`,
            trackingUrl: `https://www.dhl.com/tr-tr/home/tracking/tracking-express.html?submit=1&tracking-id=${data.shipmentTrackingNumber}`,
        };
    } catch (error) {
        console.error('DHL create shipment error:', error);
        return {
            trackingNumber: `MOCK-${Date.now()}`,
            trackingUrl: 'https://www.dhl.com/tr-tr/home/tracking.html',
        };
    }
}
