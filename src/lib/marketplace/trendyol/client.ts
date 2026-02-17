/**
 * Trendyol Seller API Client
 * Handles all communication with Trendyol marketplace
 * Documentation: https://developers.trendyol.com/
 */

import {
  TrendyolConfig,
  TrendyolCategory,
  TrendyolCategoryAttribute,
  TrendyolBrand,
  TrendyolProduct,
  TrendyolProductCreateRequest,
  TrendyolProductUpdateRequest,
  TrendyolProductListResponse,
  TrendyolBatchResponse,
  TrendyolBatchStatusResponse,
  TrendyolPriceAndInventoryRequest,
  TrendyolOrder,
  TrendyolOrderListResponse,
  TrendyolOrderFilter,
  TrendyolShipmentUpdateRequest,
  TrendyolTrackingNumberRequest,
  TrendyolClaim,
  TrendyolClaimListResponse,
  TrendyolClaimFilter,
  TrendyolCargoCompany,
  TrendyolSupplierAddress,
  TrendyolErrorResponse,
  TRENDYOL_API_URLS,
} from './types';

// ============================================
// Rate Limiter (50 requests per 10 seconds per endpoint)
// ============================================

class RateLimiter {
  private endpointRequestTimes: Map<string, number[]> = new Map();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests: number = 50, windowMs: number = 10000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  async waitForSlot(endpoint: string): Promise<void> {
    const now = Date.now();
    const baseEndpoint = this.normalizeEndpoint(endpoint);
    
    let requestTimes = this.endpointRequestTimes.get(baseEndpoint) || [];
    requestTimes = requestTimes.filter((time) => now - time < this.windowMs);

    if (requestTimes.length >= this.maxRequests) {
      const oldestRequest = requestTimes[0];
      const waitTime = this.windowMs - (now - oldestRequest) + 100;
      console.log(`[Trendyol] Rate limit reached for ${baseEndpoint}, waiting ${waitTime}ms`);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
      return this.waitForSlot(endpoint);
    }

    requestTimes.push(now);
    this.endpointRequestTimes.set(baseEndpoint, requestTimes);
  }

  private normalizeEndpoint(endpoint: string): string {
    // Normalize endpoint to group similar requests (e.g., remove IDs)
    return endpoint.replace(/\/\d+/g, '/{id}').split('?')[0];
  }
}

// ============================================
// Retry Logic
// ============================================

interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  retryableStatuses: number[];
}

const defaultRetryConfig: RetryConfig = {
  maxRetries: 3,
  baseDelay: 1000,
  maxDelay: 30000,
  retryableStatuses: [408, 429, 500, 502, 503, 504],
};

async function withRetry<T>(
  fn: () => Promise<T>,
  config: RetryConfig = defaultRetryConfig
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error as Error;

      const isRetryable =
        error instanceof TrendyolApiError &&
        config.retryableStatuses.includes(error.status);

      if (!isRetryable || attempt === config.maxRetries) {
        throw error;
      }

      const delay = Math.min(
        config.baseDelay * Math.pow(2, attempt),
        config.maxDelay
      );

      console.log(
        `[Trendyol] Retry attempt ${attempt + 1}/${config.maxRetries} after ${delay}ms`
      );

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

// ============================================
// Custom Error Class
// ============================================

export class TrendyolApiError extends Error {
  public readonly status: number;
  public readonly errors: TrendyolErrorResponse['errors'];
  public readonly rawResponse: unknown;

  constructor(message: string, status: number, errors?: TrendyolErrorResponse['errors'], rawResponse?: unknown) {
    super(message);
    this.name = 'TrendyolApiError';
    this.status = status;
    this.errors = errors;
    this.rawResponse = rawResponse;
  }
}

// ============================================
// Main API Client
// ============================================

export class TrendyolClient {
  private readonly config: TrendyolConfig;
  private readonly baseUrl: string;
  private readonly rateLimiter: RateLimiter;
  private readonly authHeader: string;
  private readonly userAgent: string;

  constructor(config: TrendyolConfig) {
    this.config = config;
    
    // Determine base URL from environment or custom URL
    this.baseUrl = config.apiUrl || 
      TRENDYOL_API_URLS[config.environment || 'production'];

    // Rate limiter: 50 requests per 10 seconds per endpoint (official limit)
    this.rateLimiter = new RateLimiter(50, 10000);

    // Basic Auth header
    const credentials = Buffer.from(
      `${config.apiKey}:${config.apiSecret}`
    ).toString('base64');
    this.authHeader = `Basic ${credentials}`;

    // User-Agent header (REQUIRED - 403 error without it)
    // Format: "{supplierId} - {integratorName}" or "{supplierId} - SelfIntegration"
    const integratorName = config.integratorName || 'SelfIntegration';
    this.userAgent = `${config.supplierId} - ${integratorName}`;
  }

  // ----------------------------------------
  // Core HTTP Methods
  // ----------------------------------------

  private async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    endpoint: string,
    body?: unknown,
    queryParams?: Record<string, string | number | boolean | undefined>
  ): Promise<T> {
    await this.rateLimiter.waitForSlot(endpoint);

    const url = new URL(`${this.baseUrl}${endpoint}`);

    if (queryParams) {
      Object.entries(queryParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    const headers: Record<string, string> = {
      Authorization: this.authHeader,
      'Content-Type': 'application/json',
      'User-Agent': this.userAgent,
    };

    const options: RequestInit = {
      method,
      headers,
    };

    if (body && (method === 'POST' || method === 'PUT')) {
      options.body = JSON.stringify(body);
    }

    return withRetry(async () => {
      const response = await fetch(url.toString(), options);

      let data: unknown;
      const contentType = response.headers.get('content-type');

      if (contentType?.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        const errorResponse = data as TrendyolErrorResponse;
        throw new TrendyolApiError(
          errorResponse.message || errorResponse.error || `HTTP ${response.status}`,
          response.status,
          errorResponse.errors,
          data
        );
      }

      return data as T;
    });
  }

  // ----------------------------------------
  // Category Operations
  // ----------------------------------------

  /**
   * Get all Trendyol categories (getCategoryTree)
   * Endpoint: GET /integration/product/product-categories
   */
  async getCategories(): Promise<TrendyolCategory[]> {
    const response = await this.request<{ categories: TrendyolCategory[] }>(
      'GET',
      '/integration/product/product-categories'
    );
    return response.categories;
  }

  /**
   * Get attributes for a specific category (getCategoryAttributes)
   * Endpoint: GET /integration/product/product-categories/{categoryId}/attributes
   */
  async getCategoryAttributes(categoryId: number): Promise<TrendyolCategoryAttribute[]> {
    const response = await this.request<{
      categoryAttributes: TrendyolCategoryAttribute[];
    }>('GET', `/integration/product/product-categories/${categoryId}/attributes`);
    return response.categoryAttributes;
  }

  // ----------------------------------------
  // Brand Operations
  // ----------------------------------------

  /**
   * Get all brands (paginated) - getBrands
   * Endpoint: GET /integration/product/brands
   */
  async getBrands(page: number = 0, size: number = 500): Promise<TrendyolBrand[]> {
    const response = await this.request<{ brands: TrendyolBrand[] }>(
      'GET',
      '/integration/product/brands',
      undefined,
      { page, size }
    );
    return response.brands;
  }

  /**
   * Search brand by name
   * Endpoint: GET /integration/product/brands/by-name
   */
  async searchBrand(name: string): Promise<TrendyolBrand[]> {
    const response = await this.request<{ brands: TrendyolBrand[] }>(
      'GET',
      '/integration/product/brands/by-name',
      undefined,
      { name }
    );
    return response.brands;
  }

  // ----------------------------------------
  // Product Operations
  // ----------------------------------------

  /**
   * Create new products (batch) - v2/createProducts
   * Endpoint: POST /integration/product/sellers/{sellerId}/products
   * Max 1000 items per request
   */
  async createProducts(
    products: TrendyolProductCreateRequest
  ): Promise<TrendyolBatchResponse> {
    return this.request<TrendyolBatchResponse>(
      'POST',
      `/integration/product/sellers/${this.config.supplierId}/products`,
      products
    );
  }

  /**
   * Update existing products (batch) - updateProduct
   * Endpoint: PUT /integration/product/sellers/{sellerId}/products
   */
  async updateProducts(
    products: TrendyolProductUpdateRequest
  ): Promise<TrendyolBatchResponse> {
    return this.request<TrendyolBatchResponse>(
      'PUT',
      `/integration/product/sellers/${this.config.supplierId}/products`,
      products
    );
  }

  /**
   * Get batch request status - getBatchRequestResult
   * Endpoint: GET /integration/product/sellers/{sellerId}/products/batch-requests/{batchRequestId}
   */
  async getBatchStatus(batchRequestId: string): Promise<TrendyolBatchStatusResponse> {
    return this.request<TrendyolBatchStatusResponse>(
      'GET',
      `/integration/product/sellers/${this.config.supplierId}/products/batch-requests/${batchRequestId}`
    );
  }

  /**
   * Poll batch until complete
   */
  async waitForBatch(
    batchRequestId: string,
    maxWaitMs: number = 300000,
    pollIntervalMs: number = 5000
  ): Promise<TrendyolBatchStatusResponse> {
    const startTime = Date.now();

    while (Date.now() - startTime < maxWaitMs) {
      const status = await this.getBatchStatus(batchRequestId);

      if (status.status === 'COMPLETED' || status.status === 'FAILED') {
        return status;
      }

      await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
    }

    throw new Error(`Batch ${batchRequestId} did not complete within ${maxWaitMs}ms`);
  }

  /**
   * List products with filters - filterProducts
   * Endpoint: GET /integration/product/sellers/{sellerId}/products
   */
  async getProducts(
    page: number = 0,
    size: number = 50,
    approved?: boolean,
    barcode?: string
  ): Promise<TrendyolProductListResponse> {
    return this.request<TrendyolProductListResponse>(
      'GET',
      `/integration/product/sellers/${this.config.supplierId}/products`,
      undefined,
      { page, size, approved, barcode }
    );
  }

  /**
   * Get product by barcode
   */
  async getProductByBarcode(barcode: string): Promise<TrendyolProduct | null> {
    const response = await this.getProducts(0, 1, undefined, barcode);
    return response.content[0] || null;
  }

  // ----------------------------------------
  // Price & Stock Operations (NO RATE LIMIT)
  // ----------------------------------------

  /**
   * Update price and stock for multiple products - updatePriceAndInventory
   * Endpoint: POST /integration/product/sellers/{sellerId}/products/price-and-inventory
   * Note: This endpoint has NO RATE LIMIT
   */
  async updatePriceAndStock(
    items: TrendyolPriceAndInventoryRequest
  ): Promise<TrendyolBatchResponse> {
    return this.request<TrendyolBatchResponse>(
      'POST',
      `/integration/product/sellers/${this.config.supplierId}/products/price-and-inventory`,
      items
    );
  }

  // ----------------------------------------
  // Order Operations
  // ----------------------------------------

  /**
   * Get orders with filters - getShipmentPackages
   * Endpoint: GET /integration/order/sellers/{sellerId}/orders
   * Max 2 weeks date range, defaults to last week if no dates provided
   */
  async getOrders(filter: TrendyolOrderFilter = {}): Promise<TrendyolOrderListResponse> {
    const params: Record<string, string | number | boolean | undefined> = {
      page: filter.page || 0,
      size: Math.min(filter.size || 50, 200), // Max 200 per page
      orderByField: filter.orderByField || 'PackageLastModifiedDate',
      orderByDirection: filter.orderByDirection || 'DESC',
    };

    if (filter.startDate) params.startDate = filter.startDate;
    if (filter.endDate) params.endDate = filter.endDate;
    if (filter.orderNumber) params.orderNumber = filter.orderNumber;
    if (filter.status) params.status = filter.status;
    if (filter.shipmentPackageIds) {
      params.shipmentPackageIds = filter.shipmentPackageIds.join(',');
    }

    return this.request<TrendyolOrderListResponse>(
      'GET',
      `/integration/order/sellers/${this.config.supplierId}/orders`,
      undefined,
      params
    );
  }

  /**
   * Get all orders (handles pagination)
   */
  async getAllOrders(filter: Omit<TrendyolOrderFilter, 'page' | 'size'> = {}): Promise<TrendyolOrder[]> {
    const allOrders: TrendyolOrder[] = [];
    let page = 0;
    const size = 200; // Max page size

    while (true) {
      const response = await this.getOrders({ ...filter, page, size });
      allOrders.push(...response.content);

      if (page >= response.totalPages - 1) break;
      page++;
    }

    return allOrders;
  }

  /**
   * Get new orders (Created status)
   */
  async getNewOrders(startDate?: number): Promise<TrendyolOrder[]> {
    const filter: TrendyolOrderFilter = {
      status: 'Created',
    };

    if (startDate) {
      filter.startDate = startDate;
    }

    return this.getAllOrders(filter);
  }

  // ----------------------------------------
  // Shipment Operations
  // ----------------------------------------

  /**
   * Update shipment status (Picking or Invoiced) - updatePackage
   * Endpoint: PUT /integration/order/sellers/{sellerId}/shipment-packages/{shipmentPackageId}
   */
  async updateShipmentStatus(
    shipmentPackageId: number,
    update: TrendyolShipmentUpdateRequest
  ): Promise<void> {
    await this.request<void>(
      'PUT',
      `/integration/order/sellers/${this.config.supplierId}/shipment-packages/${shipmentPackageId}`,
      update
    );
  }

  /**
   * Mark order as picked (preparing)
   */
  async markAsPicking(order: TrendyolOrder): Promise<void> {
    await this.updateShipmentStatus(order.id, {
      status: 'Picking',
      lines: order.lines.map((line) => ({
        lineId: line.lineId,
        quantity: line.quantity,
      })),
    });
  }

  /**
   * Mark order as invoiced (ready to ship)
   */
  async markAsInvoiced(order: TrendyolOrder): Promise<void> {
    await this.updateShipmentStatus(order.id, {
      status: 'Invoiced',
      lines: order.lines.map((line) => ({
        lineId: line.lineId,
        quantity: line.quantity,
      })),
    });
  }

  /**
   * Add tracking number to shipment - updateTrackingNumber
   * Endpoint: PUT /integration/order/sellers/{sellerId}/shipment-packages/{shipmentPackageId}/update-tracking-number
   */
  async updateTrackingNumber(
    shipmentPackageId: number,
    trackingNumber: string
  ): Promise<void> {
    await this.request<void>(
      'PUT',
      `/integration/order/sellers/${this.config.supplierId}/shipment-packages/${shipmentPackageId}/update-tracking-number`,
      { trackingNumber } as TrendyolTrackingNumberRequest
    );
  }

  // ----------------------------------------
  // Claims (Returns & Cancellations)
  // ----------------------------------------

  /**
   * Get claims with filters - getClaims
   * Endpoint: GET /integration/claim/sellers/{sellerId}/claims
   */
  async getClaims(filter: TrendyolClaimFilter = {}): Promise<TrendyolClaimListResponse> {
    const params: Record<string, string | number | boolean | undefined> = {
      page: filter.page || 0,
      size: filter.size || 50,
    };

    if (filter.startDate) params.startDate = filter.startDate;
    if (filter.endDate) params.endDate = filter.endDate;
    if (filter.claimType) params.claimType = filter.claimType;
    if (filter.status) params.status = filter.status;

    return this.request<TrendyolClaimListResponse>(
      'GET',
      `/integration/claim/sellers/${this.config.supplierId}/claims`,
      undefined,
      params
    );
  }

  /**
   * Get all claims (handles pagination)
   */
  async getAllClaims(filter: Omit<TrendyolClaimFilter, 'page' | 'size'> = {}): Promise<TrendyolClaim[]> {
    const allClaims: TrendyolClaim[] = [];
    let page = 0;
    const size = 50;

    while (true) {
      const response = await this.getClaims({ ...filter, page, size });
      allClaims.push(...response.content);

      if (page >= response.totalPages - 1) break;
      page++;
    }

    return allClaims;
  }

  // ----------------------------------------
  // Utility Operations
  // ----------------------------------------

  /**
   * Get cargo companies - getProviders
   * Endpoint: GET /integration/product/cargo-providers
   */
  async getCargoCompanies(): Promise<TrendyolCargoCompany[]> {
    const response = await this.request<TrendyolCargoCompany[]>(
      'GET',
      '/integration/product/cargo-providers'
    );
    return response;
  }

  /**
   * Get supplier addresses - getSuppliersAddresses
   * Endpoint: GET /integration/seller/sellers/{sellerId}/addresses
   * Note: Limited to 1 request per hour
   */
  async getSupplierAddresses(): Promise<TrendyolSupplierAddress[]> {
    const response = await this.request<{
      supplierAddresses: TrendyolSupplierAddress[];
    }>('GET', `/integration/seller/sellers/${this.config.supplierId}/addresses`);
    return response.supplierAddresses;
  }

  /**
   * Get base URL for debugging/logging
   */
  getBaseUrl(): string {
    return this.baseUrl;
  }
}
