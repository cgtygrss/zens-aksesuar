/**
 * Trendyol Seller API Types
 * Documentation: https://developers.trendyol.com/
 */

// ============================================
// Configuration
// ============================================

export type TrendyolEnvironment = 'production' | 'stage';

export interface TrendyolConfig {
  /** Supplier/Seller ID from Trendyol Seller Center */
  supplierId: string;
  /** API Key from Trendyol Seller Center */
  apiKey: string;
  /** API Secret Key from Trendyol Seller Center */
  apiSecret: string;
  /** Environment: 'production' or 'stage' */
  environment?: TrendyolEnvironment;
  /** Custom API URL (overrides environment) */
  apiUrl?: string;
  /** Integrator company name (max 30 chars alphanumeric). Use 'SelfIntegration' for self-developed */
  integratorName?: string;
}

export const TRENDYOL_API_URLS = {
  production: 'https://apigw.trendyol.com',
  stage: 'https://stageapigw.trendyol.com',
} as const;

// ============================================
// Categories & Attributes
// ============================================

export interface TrendyolCategory {
  id: number;
  name: string;
  parentId?: number;
  subCategories?: TrendyolCategory[];
}

export interface TrendyolCategoryAttribute {
  id: number;
  name: string;
  required: boolean;
  allowCustom: boolean;
  varianter: boolean;
  slicer: boolean;
  attributeValues: TrendyolAttributeValue[];
}

export interface TrendyolAttributeValue {
  id: number;
  name: string;
}

// ============================================
// Brands
// ============================================

export interface TrendyolBrand {
  id: number;
  name: string;
}

// ============================================
// Products
// ============================================

export interface TrendyolProductImage {
  url: string;
}

export interface TrendyolProductAttribute {
  attributeId: number;
  attributeValueId?: number;
  customAttributeValue?: string;
}

export interface TrendyolProductRequest {
  /** Unique barcode (max 40 chars). Special chars allowed: . - _ */
  barcode: string;
  /** Product title (max 100 chars) */
  title: string;
  /** Your internal product ID for grouping variants (max 40 chars) */
  productMainId: string;
  /** Trendyol Brand ID from getBrands API */
  brandId: number;
  /** Trendyol Category ID from getCategoryTree API */
  categoryId: number;
  /** Stock quantity */
  quantity: number;
  /** Your internal unique stock code (max 100 chars) */
  stockCode: string;
  /** Dimensional weight (deci) - REQUIRED */
  dimensionalWeight: number;
  /** Product description (max 30000 chars, HTML allowed) */
  description: string;
  /** Currency type */
  currencyType: 'TRY' | 'USD' | 'EUR';
  /** List price (PSF - crossed out price when sale price is lower) */
  listPrice: number;
  /** Sale price (TSF) */
  salePrice: number;
  /** Trendyol Cargo Company ID from getProviders API - REQUIRED */
  cargoCompanyId: number;
  /** Shipment duration in days (optional, uses default if not set) */
  deliveryDuration?: number;
  /** Fast delivery options */
  deliveryOption?: {
    deliveryDuration: number;
    fastDeliveryType?: 'SAME_DAY_SHIPPING' | 'FAST_DELIVERY';
  };
  /** Product images (max 8, must be HTTPS, recommended 1200x1800 96dpi) */
  images: TrendyolProductImage[];
  /** VAT rate (0, 1, 10, or 20) */
  vatRate: number;
  /** Lot/Batch number for regulated products (max 100 chars) */
  lotNumber?: string;
  /** Shipment warehouse address ID */
  shipmentAddressId?: number;
  /** Return warehouse address ID */
  returningAddressId?: number;
  /** Category attributes from getCategoryAttributes API */
  attributes?: TrendyolProductAttribute[];
}

export interface TrendyolProductCreateRequest {
  items: TrendyolProductRequest[];
}

export interface TrendyolProductUpdateRequest {
  items: TrendyolProductRequest[];
}

// Alias for clearer naming in service layer
export type TrendyolProductItem = TrendyolProductRequest;

export interface TrendyolProduct {
  id: string;
  approved: boolean;
  archived: boolean;
  productCode: string;
  batchRequestId: string;
  supplierId: number;
  createDateTime: number;
  lastUpdateDate: number;
  gender: string;
  brand: string;
  barcode: string;
  title: string;
  categoryName: string;
  productMainId: string;
  brandId: number;
  pimCategoryId: number;
  categoryId: number;
  quantity: number;
  stockCode: string;
  dimensionalWeight: number;
  description: string;
  currencyType: string;
  listPrice: number;
  salePrice: number;
  vatRate: number;
  hasActiveCampaign: boolean;
  stockUnitType: string;
  images: TrendyolProductImage[];
  attributes: TrendyolProductAttribute[];
  platformListingId?: string;
  stockId?: string;
  productContentId?: number;
  lockedBasicAttributes?: boolean;
  onSale?: boolean;
  rejectReasonDetails?: TrendyolRejectReason[];
}

export interface TrendyolRejectReason {
  en: string;
  tr: string;
}

export interface TrendyolProductListResponse {
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
  content: TrendyolProduct[];
}

// ============================================
// Batch Operations
// ============================================

export interface TrendyolBatchResponse {
  batchRequestId: string;
}

export interface TrendyolBatchStatusResponse {
  batchRequestId: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  creationDate: number;
  lastModification: number;
  sourceType: string;
  itemCount: number;
  items?: TrendyolBatchItem[];
}

export interface TrendyolBatchItem {
  requestItem: TrendyolProductRequest;
  status: 'SUCCESS' | 'FAILED';
  barcode?: string;
  failureReasons?: string[];
}

// ============================================
// Price & Stock Updates
// ============================================

export interface TrendyolPriceAndInventoryItem {
  barcode: string;
  quantity: number;
  salePrice: number;
  listPrice: number;
}

export interface TrendyolPriceAndInventoryRequest {
  items: TrendyolPriceAndInventoryItem[];
}

// ============================================
// Orders
// ============================================

export interface TrendyolOrderLine {
  /** Line item ID */
  lineId: number;
  id?: number;
  productId: number;
  productCode: number;
  /** Content ID */
  contentId?: number;
  /** Your stock code (sent in createProducts) */
  merchantSku: string;
  stockCode?: string;
  /** SKU/barcode */
  sku?: string;
  productName: string;
  quantity: number;
  productSize: string;
  merchantId: number;
  sellerId?: number;
  amount: number;
  /** Line gross amount */
  lineGrossAmount?: number;
  discount: number;
  lineTotalDiscount?: number;
  lineSellerDiscount?: number;
  /** Trendyol discount */
  tyDiscount?: number;
  lineTyDiscount?: number;
  discountDetails?: Array<{
    lineItemPrice: number;
    lineItemDiscount: number;
    lineItemSellerDiscount: number;
    lineItemTyDiscount: number;
  }>;
  price: number;
  lineUnitPrice?: number;
  currencyCode: string;
  productColor: string;
  vatBaseAmount: number;
  vatRate?: number;
  barcode: string;
  orderLineItemStatusName: string;
  /** Product origin country code */
  productOrigin?: string;
  fastDeliveryOptions?: string[];
  productCategoryId?: number;
  /** Commission percentage */
  commission?: number;
  cancelledBy?: string;
  cancelReason?: string;
  cancelReasonCode?: string;
}

export interface TrendyolCustomer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  nationalId?: string;
}

export interface TrendyolAddress {
  id: number;
  firstName: string;
  lastName: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  cityCode: number;
  district: string;
  districtId: number;
  /** CEE region only */
  countyId?: number;
  countyName?: string;
  /** GULF region only */
  shortAddress?: string;
  stateName?: string;
  addressLines?: {
    addressLine1?: string;
    addressLine2?: string;
  };
  postalCode: string;
  countryCode: string;
  neighborhoodId?: number;
  neighborhood?: string;
  phone?: string;
  fullName: string;
  fullAddress: string;
  /** Corporate invoice fields (only when commercial=true) */
  taxOffice?: string;
  taxNumber?: string;
  /** E-invoice recipient check */
  eInvoiceAvailable?: boolean;
  latitude?: string;
  longitude?: string;
}

export interface TrendyolOrder {
  shipmentAddress: TrendyolAddress;
  orderNumber: string;
  grossAmount: number;
  /** Package-level gross amount */
  packageGrossAmount?: number;
  totalDiscount: number;
  /** Seller's discount on package */
  packageSellerDiscount?: number;
  /** Trendyol's discount (only when commercial=true) */
  totalTyDiscount?: number;
  packageTyDiscount?: number;
  packageTotalDiscount?: number;
  totalPrice: number;
  packageTotalPrice?: number;
  taxNumber?: string;
  invoiceAddress: TrendyolAddress;
  customerFirstName: string;
  customerEmail: string;
  customerId: number;
  customerLastName: string;
  /** Shipment package ID */
  id: number;
  shipmentPackageId?: number;
  supplierId?: number;
  cargoTrackingNumber?: number;
  cargoTrackingLink?: string;
  cargoSenderNumber?: string;
  cargoProviderName?: string;
  lines: TrendyolOrderLine[];
  /** Order timestamp in milliseconds (GMT+3) */
  orderDate: number;
  /** Identity number for gold/high-value orders */
  identityNumber?: string;
  tcIdentityNumber?: string;
  currencyCode: string;
  packageHistories: TrendyolPackageHistory[];
  shipmentPackageStatus: TrendyolShipmentStatus;
  status: string;
  /** 'Shipment' or 'CollectionPoint' */
  deliveryAddressType?: string;
  deliveryType?: string;
  timeSlotId?: number;
  scheduledDeliveryStoreId?: string;
  estimatedDeliveryStartDate?: number;
  estimatedDeliveryEndDate?: number;
  totalItemCount?: number;
  agreedDeliveryDate?: number;
  extendedAgreedDeliveryDate?: number;
  agreedDeliveryDateExtendible?: boolean;
  agreedDeliveryExtensionStartDate?: number;
  agreedDeliveryExtensionEndDate?: number;
  deliveredByService?: boolean;
  warehouseId?: number;
  lastModifiedDate?: number;
  /** Corporate order if true */
  commercial?: boolean;
  fastDelivery?: boolean;
  originShipmentDate?: number;
  deliveredDate?: number;
  invoiceLink?: string;
  fastDeliveryType?: string;
  /** Micro export order */
  micro?: boolean;
  /** Gift box requested */
  giftBoxRequested?: boolean;
  /** 3P by Trendyol export order */
  '3pByTrendyol'?: boolean;
  /** ETGB number for micro orders */
  etgbNo?: string;
  etgbDate?: number;
  /** Package contains dangerous products (batteries, perfume, etc.) */
  containsDangerousProduct?: boolean;
  /** Package weight in deci */
  cargoDeci?: number;
  /** Cash on delivery */
  isCod?: boolean;
  /** How package was created: 'order-creation', 'split', 'cancel', 'transfer' */
  createdBy?: string;
  originPackageIds?: number[];
  /** HS code for micro orders */
  hsCode?: string;
  /** Who pays for shipping: 1 = seller agreement */
  whoPays?: number;
}

export interface TrendyolPackageHistory {
  createdDate: number;
  status: TrendyolShipmentStatus;
}

/**
 * Package/Shipment statuses from Trendyol
 * - Awaiting: Payment pending (don't process, only use for stock updates)
 * - Created: Ready to ship
 * - Picking: Being prepared (sent by seller)
 * - Invoiced: Invoice issued (sent by seller)
 * - Shipped: In transit
 * - AtCollectionPoint: At PUDO delivery point
 * - Cancelled: Cancelled (includes UnSupplied)
 * - UnPacked: Package was split
 * - Delivered: Delivered (final state)
 * - UnDelivered: Could not be delivered
 * - Returned: Returned to seller (final state)
 */
export type TrendyolShipmentStatus =
  | 'Awaiting'
  | 'Created'
  | 'Picking'
  | 'Invoiced'
  | 'Shipped'
  | 'AtCollectionPoint'
  | 'Delivered'
  | 'UnDelivered'
  | 'Accepted'
  | 'Returned'
  | 'Repack'
  | 'UnPacked'
  | 'UnSupplied'
  | 'Cancelled';

export interface TrendyolOrderListResponse {
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
  content: TrendyolOrder[];
}

export interface TrendyolOrderFilter {
  startDate?: number; // Unix timestamp in ms
  endDate?: number;
  page?: number;
  size?: number;
  orderNumber?: string;
  status?: TrendyolShipmentStatus;
  orderByField?: 'PackageLastModifiedDate' | 'CreatedDate';
  orderByDirection?: 'ASC' | 'DESC';
  shipmentPackageIds?: number[];
}

// ============================================
// Shipment
// ============================================

export interface TrendyolShipmentUpdateRequest {
  lines: { lineId: number; quantity: number }[];
  status: 'Picking' | 'Invoiced';
}

export interface TrendyolTrackingNumberRequest {
  trackingNumber: string;
}

// ============================================
// Claims (Returns & Cancellations)
// ============================================

export interface TrendyolClaim {
  id: number;
  orderNumber: string;
  orderDate: number;
  customerId: number;
  customerFirstName: string;
  customerLastName: string;
  claimDate: number;
  claimType: 'Return' | 'Cancel';
  claimItems: TrendyolClaimItem[];
  cargoTrackingNumber?: string;
  cargoProviderName?: string;
  cargoProviderCode?: string;
  approved?: boolean;
  approvedDate?: number;
}

export interface TrendyolClaimItem {
  id: number;
  orderLineId: number;
  barcode: string;
  quantity: number;
  reason: string;
  reasonDetail?: string;
  productName: string;
  productSize?: string;
  productColor?: string;
}

export interface TrendyolClaimListResponse {
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
  content: TrendyolClaim[];
}

export interface TrendyolClaimFilter {
  startDate?: number;
  endDate?: number;
  page?: number;
  size?: number;
  claimType?: 'Return' | 'Cancel';
  status?: string;
}

// ============================================
// Error Response
// ============================================

export interface TrendyolErrorResponse {
  errors?: TrendyolError[];
  error?: string;
  message?: string;
  timestamp?: number;
  status?: number;
  path?: string;
}

export interface TrendyolError {
  code: number;
  message: string;
  longMessage?: string;
}

// ============================================
// Cargo Companies
// ============================================

export interface TrendyolCargoCompany {
  id: number;
  code: string;
  name: string;
  taxNumber: string;
}

// ============================================
// Addresses (Supplier)
// ============================================

export interface TrendyolSupplierAddress {
  id: number;
  addressType: 'Shipment' | 'Invoice' | 'Return';
  country: string;
  city: string;
  cityCode: number;
  district: string;
  districtId: number;
  postCode: string;
  address: string;
  returningAddress?: boolean;
  shipmentAddress?: boolean;
  invoiceAddress?: boolean;
  default?: boolean;
}
