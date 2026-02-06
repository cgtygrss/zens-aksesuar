import 'dotenv/config';
import mongoose from "mongoose";
import { Category } from "./models/category";
import { Material } from "./models/material";
import { JewelryType } from "./models/jewelry-type";
import { Product } from "./models/product";
import { User } from "./models/user";
import { Address } from "./models/address";
import { ProductVariant } from "./models/product-variant";
import { ProductImage } from "./models/product-image";
import { Coupon } from "./models/coupon";
import { CompatibilityRule } from "./models/compatibility-rule";
import { Wishlist } from "./models/wishlist";
import { Cart, CartItem } from "./models/cart";
import { Order, OrderItem, Payment } from "./models/order";
import bcrypt from 'bcryptjs';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDoc = any;

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error('Missing MONGODB_URI in environment');
  }
  await mongoose.connect(process.env.MONGODB_URI);

  // Example seed data
  const categories = [
    { slug: 'rings', nameEn: 'Rings', nameTr: 'Yüzükler', descEn: 'Beautiful rings for all occasions', descTr: 'Her durum için güzel yüzükler', position: 1, isActive: true },
    { slug: 'necklaces', nameEn: 'Necklaces', nameTr: 'Kolyeler', descEn: 'Elegant necklaces and pendants', descTr: 'Zarif kolyeler ve pandantifler', position: 2, isActive: true },
    { slug: 'bracelets', nameEn: 'Bracelets', nameTr: 'Bilezikler', descEn: 'Stunning bracelets and bangles', descTr: 'Muhteşem bilezikler ve kelepçeler', position: 3, isActive: true },
    { slug: 'earrings', nameEn: 'Earrings', nameTr: 'Küpeler', descEn: 'Gorgeous earrings collection', descTr: 'Muhteşem küpe koleksiyonu', position: 4, isActive: true },
    { slug: 'watches', nameEn: 'Watches', nameTr: 'Saatler', descEn: 'Luxury watches and timepieces', descTr: 'Lüks saatler', position: 5, isActive: true },
    { slug: 'anklets', nameEn: 'Anklets', nameTr: 'Halhallar', descEn: 'Delicate anklets for summer', descTr: 'Yaz için zarif halhallar', position: 6, isActive: true },
  ];
  const materials = [
    { code: 'GOLD', nameEn: 'Gold', nameTr: 'Altın', color: '#D4AF37', priceMultiplier: '1.5', isActive: true },
    { code: 'SILVER', nameEn: 'Silver', nameTr: 'Gümüş', color: '#C0C0C0', priceMultiplier: '1.0', isActive: true },
    { code: 'ROSE_GOLD', nameEn: 'Rose Gold', nameTr: 'Pembe Altın', color: '#B76E79', priceMultiplier: '1.6', isActive: true },
    { code: 'PLATINUM', nameEn: 'Platinum', nameTr: 'Platin', color: '#E5E4E2', priceMultiplier: '2.0', isActive: true },
    { code: 'STEEL', nameEn: 'Stainless Steel', nameTr: 'Paslanmaz Çelik', color: '#71797E', priceMultiplier: '0.8', isActive: true },
    { code: 'BRONZE', nameEn: 'Bronze', nameTr: 'Bronz', color: '#CD7F32', priceMultiplier: '0.9', isActive: true },
    { code: 'COPPER', nameEn: 'Copper', nameTr: 'Bakır', color: '#B87333', priceMultiplier: '0.85', isActive: true },
    { code: 'TITANIUM', nameEn: 'Titanium', nameTr: 'Titanyum', color: '#878681', priceMultiplier: '1.3', isActive: true },
    { code: 'WHITE_GOLD', nameEn: 'White Gold', nameTr: 'Beyaz Altın', color: '#FFFFF0', priceMultiplier: '1.7', isActive: true },
  ];
  const jewelryTypes = [
    {
      slug: 'engagement',
      nameEn: 'Engagement',
      nameTr: 'Nişan',
      slots: [
        { id: 'center', type: 'STONE', name: 'Center Stone', required: true, maxItems: 1 },
      ],
      requiredSlots: ['center'],
    },
    {
      slug: 'wedding',
      nameEn: 'Wedding',
      nameTr: 'Düğün',
      slots: [
        { id: 'band', type: 'BAND', name: 'Band', required: true, maxItems: 1 },
      ],
      requiredSlots: ['band'],
    },
    {
      slug: 'fashion',
      nameEn: 'Fashion',
      nameTr: 'Moda',
      slots: [],
      requiredSlots: [],
    },
  ];

  await Category.deleteMany({});
  await Material.deleteMany({});
  await JewelryType.deleteMany({});
  await Product.deleteMany({});

  const insertedCategories = await Category.insertMany(categories);
  const insertedMaterials: AnyDoc[] = await Material.insertMany(materials);
  const insertedJewelryTypes = await JewelryType.insertMany(jewelryTypes);

  // Seed products linked to categories and jewelry types
  const products = [] as Record<string, unknown>[];
  
  // Product names and prices for variety
  const productVariants = [
    { suffix: 'classic', nameEn: 'Classic', nameTr: 'Klasik', price: '199.99', isFeatured: false },
    { suffix: 'modern', nameEn: 'Modern', nameTr: 'Modern', price: '299.99', isFeatured: true },
    { suffix: 'elegant', nameEn: 'Elegant', nameTr: 'Zarif', price: '449.99', isFeatured: true },
    { suffix: 'minimalist', nameEn: 'Minimalist', nameTr: 'Minimalist', price: '179.99', isFeatured: false },
    { suffix: 'luxury', nameEn: 'Luxury', nameTr: 'Lüks', price: '899.99', isFeatured: true },
    { suffix: 'vintage', nameEn: 'Vintage', nameTr: 'Vintage', price: '349.99', isFeatured: false },
  ];

  let productIndex = 0;
  for (const cat of insertedCategories) {
    // choose a jewelry type for this category when applicable
    const jt = insertedJewelryTypes.find((j) => j.slug === (cat.slug === 'rings' ? 'engagement' : cat.slug === 'necklaces' ? 'fashion' : 'wedding')) || insertedJewelryTypes[0];

    for (const variant of productVariants) {
      productIndex++;
      products.push({
        categoryId: cat._id,
        jewelryTypeId: jt._id,
        sku: `${cat.slug.toUpperCase()}-${String(productIndex).padStart(3, '0')}`,
        slug: `${cat.slug}-${variant.suffix}-${String(productIndex).padStart(3, '0')}`,
        nameEn: `${cat.nameEn} ${variant.nameEn}`,
        nameTr: `${cat.nameTr} ${variant.nameTr}`,
        descEn: `Beautiful ${variant.nameEn.toLowerCase()} ${cat.nameEn.toLowerCase()} crafted with care and precision.`,
        descTr: `Güzel ${variant.nameTr.toLowerCase()} ${cat.nameTr.toLowerCase()} özenle ve titizlikle üretilmiştir.`,
        basePriceTRY: mongoose.Types.Decimal128.fromString(variant.price),
        slotType: 'NONE',
        tags: [cat.slug, variant.suffix],
        isFeatured: variant.isFeatured,
        isActive: true,
        position: productIndex,
      });
    }
  }

  const insertedProducts: AnyDoc[] = await Product.insertMany(products);

  // ----- Additional collections -----
  await User.deleteMany({});
  await Address.deleteMany({});
  await ProductVariant.deleteMany({});
  await ProductImage.deleteMany({});
  await Coupon.deleteMany({});
  await CompatibilityRule.deleteMany({});
  await Wishlist.deleteMany({});
  await Cart.deleteMany({});
  await CartItem.deleteMany({});
  await Order.deleteMany({});

  // Users
  const users = [
    {
      email: 'admin@example.com',
      password: bcrypt.hashSync('adminpass', 10),
      name: 'Admin User',
      role: 'super_admin',
      locale: 'tr',
      marketingConsent: true,
    },
    {
      email: 'user@example.com',
      password: bcrypt.hashSync('userpass', 10),
      name: 'Test User',
      role: 'customer',
      locale: 'tr',
      marketingConsent: false,
    },
    {
      email: 'test@test.com',
      password: bcrypt.hashSync('test123', 10),
      name: 'Demo User',
      role: 'customer',
      locale: 'tr',
      marketingConsent: true,
    },
  ];

  const insertedUsers: AnyDoc[] = await User.insertMany(users);

  // Addresses for the test user
  const addresses = [
    {
      userId: insertedUsers[1]._id,
      title: 'Home',
      firstName: 'Test',
      lastName: 'User',
      phone: '+905555555555',
      street: 'Example St. 123',
      apartment: 'Apt 1',
      city: 'Istanbul',
      district: 'Kadikoy',
      postalCode: '34710',
      country: 'TR',
      isDefault: true,
    },
  ];

  const insertedAddresses: AnyDoc[] = await Address.insertMany(addresses);

  // Variants and images for products
  const variants: Record<string, unknown>[] = [];
  const images: Record<string, unknown>[] = [];
  
  // Use real jewelry images from Unsplash - expanded collection
  const jewelryImages = [
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop', // ring classic
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop', // ring modern
    'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=800&h=800&fit=crop', // ring elegant
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop', // necklace
    'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&h=800&fit=crop', // necklace modern
    'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=800&h=800&fit=crop', // necklace elegant
    'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&h=800&fit=crop', // bracelet
    'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800&h=800&fit=crop', // bracelet modern
    'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&h=800&fit=crop', // earrings
    'https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?w=800&h=800&fit=crop', // earrings modern
    'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&h=800&fit=crop', // watch
    'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?w=800&h=800&fit=crop', // anklet
  ];

  for (let i = 0; i < insertedProducts.length; i++) {
    const p = insertedProducts[i];
    // Rotate through materials for variety
    const material = insertedMaterials[i % insertedMaterials.length];
    const vsku = `${p.sku}-V1`;
    const imageUrl = jewelryImages[i % jewelryImages.length];
    const basePrice = parseFloat(p.basePriceTRY?.toString() || '199.99');
    const materialMultiplier = parseFloat(material.priceMultiplier?.toString() || '1');
    
    variants.push({
      productId: p._id,
      materialId: material._id,
      sku: vsku,
      nameEn: `${p.nameEn} - ${material.nameEn}`,
      nameTr: `${p.nameTr} - ${material.nameTr}`,
      priceTRY: mongoose.Types.Decimal128.fromString((basePrice * materialMultiplier).toFixed(2)),
      stock: Math.floor(Math.random() * 50) + 10,
      images: [imageUrl],
      isDefault: true,
      isActive: true,
    });

    images.push({
      productId: p._id,
      url: imageUrl,
      alt: `${p.nameEn} image`,
      position: 0,
      isPreview: true,
    });
  }

  const insertedVariants: AnyDoc[] = await ProductVariant.insertMany(variants);
  await ProductImage.insertMany(images);

  // Coupon
  const now = new Date();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _coupon = await Coupon.create({
    code: 'WELCOME10',
    type: 'PERCENTAGE',
    value: mongoose.Types.Decimal128.fromString('10'),
    validFrom: now,
    validUntil: new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30),
    isActive: true,
  });

  // Compatibility rule example (incompatible categories)
  await CompatibilityRule.create({
    name: 'Rings vs Bracelets incompatible',
    ruleType: 'INCOMPATIBLE',
    sourceType: 'CATEGORY',
    sourceId: 'rings',
    targetType: 'CATEGORY',
    targetId: 'bracelets',
  });

  // Wishlist (user likes the first product)
  await Wishlist.create({
    userId: insertedUsers[1]._id,
    productId: insertedProducts[0]._id,
  });

  // Cart for test user with one cart item
  const cart = await Cart.create({
    userId: insertedUsers[1]._id,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
  });

  await CartItem.create({
    cartId: cart._id,
    variantId: insertedVariants[0]._id,
    quantity: 2,
  });

  // Create a simple order for the user
  const orderSubtotal = mongoose.Types.Decimal128.fromString('499.98');
  const shipping = mongoose.Types.Decimal128.fromString('20');
  const tax = mongoose.Types.Decimal128.fromString('0');
  const total = mongoose.Types.Decimal128.fromString('519.98');

  const order = await Order.create({
    userId: insertedUsers[1]._id,
    orderNumber: `ORD-${Date.now()}`,
    subtotalTRY: orderSubtotal,
    shippingTRY: shipping,
    taxTRY: tax,
    discountTRY: mongoose.Types.Decimal128.fromString('0'),
    totalTRY: total,
    shippingAddress: {
      fullName: `${insertedAddresses[0].firstName} ${insertedAddresses[0].lastName}`,
      phone: insertedAddresses[0].phone,
      line1: insertedAddresses[0].street,
      line2: insertedAddresses[0].apartment,
      city: insertedAddresses[0].city,
      district: insertedAddresses[0].district,
      postalCode: insertedAddresses[0].postalCode,
      country: insertedAddresses[0].country,
    },
    billingAddress: {
      fullName: `${insertedAddresses[0].firstName} ${insertedAddresses[0].lastName}`,
      phone: insertedAddresses[0].phone,
      line1: insertedAddresses[0].street,
      line2: insertedAddresses[0].apartment,
      city: insertedAddresses[0].city,
      district: insertedAddresses[0].district,
      postalCode: insertedAddresses[0].postalCode,
      country: insertedAddresses[0].country,
    },
  });

  await OrderItem.create({
    orderId: order._id,
    variantId: insertedVariants[0]._id,
    productSnapshot: {
      sku: insertedVariants[0].sku,
      name: insertedVariants[0].nameEn,
      image: insertedVariants[0].images?.[0],
    },
    quantity: 2,
    unitPrice: mongoose.Types.Decimal128.fromString('249.99'),
    totalPrice: mongoose.Types.Decimal128.fromString('499.98'),
    isBundle: false,
  });

  await Payment.create({
    orderId: order._id,
    provider: 'stripe',
    status: 'COMPLETED',
    amount: total,
    currency: 'TRY',
  });

  console.log(
    "Database seeded! (categories, materials, jewelry types, products, users, addresses, variants, images, coupons, rules, wishlist, carts, orders)"
  );
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
