const subDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

const users = [
  {
    name: 'Admin User',
    email: 'admin@ims.com',
    password: 'admin123',
    phone: '+1-555-0000',
    role: 'admin'
  },
  {
    name: 'Warehouse Supervisor',
    email: 'supervisor@ims.com',
    password: 'supervisor123',
    phone: '+1-555-0001',
    role: 'staff'
  }
];

const categories = [
  { name: 'Electronics', description: 'Electronic components and devices' },
  { name: 'Office Supplies', description: 'Stationery and office materials' },
  { name: 'Food & Beverages', description: 'Food items and beverages for staff' },
  { name: 'Cleaning Supplies', description: 'Cleaning and maintenance products' },
  { name: 'Packaging', description: 'Packaging and shipping materials' },
  { name: 'Raw Materials', description: 'Core materials used in production' }
];

const suppliers = [
  {
    name: 'TechCorp Supplies',
    contact: {
      phone: '+1-555-1010',
      email: 'orders@techcorp.com',
      alternatePhone: '+1-555-1011'
    },
    address: {
      street: '123 Innovation Way',
      city: 'San Jose',
      state: 'CA',
      zipCode: '95110',
      country: 'USA'
    },
    paymentTerms: 'Net 30 days',
    notes: 'Preferred partner for all hardware peripherals'
  },
  {
    name: 'OfficeMart',
    contact: {
      phone: '+1-555-2020',
      email: 'support@officemart.com'
    },
    address: {
      street: '456 Corporate Plaza',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA'
    },
    paymentTerms: 'Net 15 days',
    notes: 'Provides next-day delivery on most office supplies'
  },
  {
    name: 'FreshFoods Inc',
    contact: {
      phone: '+1-555-3030',
      email: 'hello@freshfoods.com'
    },
    address: {
      street: '789 Market Street',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60604',
      country: 'USA'
    },
    paymentTerms: 'Net 7 days',
    notes: 'Organic certified supplier for all pantry needs'
  },
  {
    name: 'CleanCorp',
    contact: {
      phone: '+1-555-4040',
      email: 'sales@cleancorp.com'
    },
    address: {
      street: '321 Hygiene Avenue',
      city: 'Houston',
      state: 'TX',
      zipCode: '77002',
      country: 'USA'
    },
    paymentTerms: 'Net 21 days',
    notes: 'Specialises in industrial-grade cleaning agents'
  }
];

const units = [
  { name: 'Piece', abbreviation: 'PC', type: 'count' },
  { name: 'Box', abbreviation: 'BOX', type: 'count' },
  { name: 'Kilogram', abbreviation: 'KG', type: 'weight' },
  { name: 'Liter', abbreviation: 'L', type: 'volume' },
  { name: 'Pack', abbreviation: 'PACK', type: 'count' }
];

const products = [
  {
    name: 'Wireless Mouse',
    categoryName: 'Electronics',
    supplierName: 'TechCorp Supplies',
    unitAbbreviation: 'PC',
    quantity: 126,
    minQuantity: 20,
    price: 29.99,
    cost: 17.5,
    location: 'Electronics Shelf A1',
    description: 'Ergonomic wireless optical mouse with USB receiver and adjustable DPI settings'
  },
  {
    name: 'A4 Paper (500 sheets)',
    categoryName: 'Office Supplies',
    supplierName: 'OfficeMart',
    unitAbbreviation: 'BOX',
    quantity: 60,
    minQuantity: 25,
    price: 9.49,
    cost: 5.8,
    location: 'Office Supplies B2',
    description: 'Premium quality 80gsm white paper for everyday printing needs'
  },
  {
    name: 'Organic Coffee Beans',
    categoryName: 'Food & Beverages',
    supplierName: 'FreshFoods Inc',
    unitAbbreviation: 'KG',
    quantity: 8,
    minQuantity: 12,
    price: 49.99,
    cost: 31.5,
    location: 'Pantry Shelf C3',
    description: 'Single-origin Arabica beans roasted weekly for maximum freshness'
  },
  {
    name: 'All-Purpose Cleaner',
    categoryName: 'Cleaning Supplies',
    supplierName: 'CleanCorp',
    unitAbbreviation: 'L',
    quantity: 42,
    minQuantity: 10,
    price: 13.5,
    cost: 8.1,
    location: 'Cleaning Supplies D1',
    description: 'Concentrated formula suitable for floor, glass, and surface cleaning'
  },
  {
    name: 'Cardboard Boxes (Small)',
    categoryName: 'Packaging',
    supplierName: 'OfficeMart',
    unitAbbreviation: 'BOX',
    quantity: 180,
    minQuantity: 40,
    price: 2.75,
    cost: 1.35,
    location: 'Packaging Area E2',
    description: 'Durable corrugated boxes sized 10x10x5 inches for shipping small items'
  },
  {
    name: 'Steel Sheets',
    categoryName: 'Raw Materials',
    supplierName: 'TechCorp Supplies',
    unitAbbreviation: 'PC',
    quantity: 3,
    minQuantity: 5,
    price: 92.0,
    cost: 68.0,
    location: 'Raw Materials F1',
    description: 'Grade 304 stainless steel sheets, 2mm thickness, 4x8 feet'
  },
  {
    name: 'LED Light Bulbs',
    categoryName: 'Electronics',
    supplierName: 'TechCorp Supplies',
    unitAbbreviation: 'PACK',
    quantity: 95,
    minQuantity: 25,
    price: 9.49,
    cost: 4.75,
    location: 'Electronics Shelf A2',
    description: 'Energy-efficient LED bulbs, warm white, E26 base, pack of 4'
  },
  {
    name: 'Black Pens (Pack of 12)',
    categoryName: 'Office Supplies',
    supplierName: 'OfficeMart',
    unitAbbreviation: 'PACK',
    quantity: 0,
    minQuantity: 12,
    price: 7.5,
    cost: 3.45,
    location: 'Office Supplies B1',
    description: 'Smooth-writing black ballpoint pens with quick-drying ink'
  }
];

const stockLogTemplates = [
  {
    productName: 'Wireless Mouse',
    type: 'in',
    quantity: 36,
    previousQuantity: 90,
    newQuantity: 126,
    reason: 'purchase',
    notes: 'Quarterly bulk restock from TechCorp',
    createdAt: subDays(7)
  },
  {
    productName: 'A4 Paper (500 sheets)',
    type: 'out',
    quantity: 20,
    previousQuantity: 80,
    newQuantity: 60,
    reason: 'sale',
    notes: 'Fulfilled office supply requisition for finance department',
    createdAt: subDays(3)
  },
  {
    productName: 'Organic Coffee Beans',
    type: 'out',
    quantity: 7,
    previousQuantity: 15,
    newQuantity: 8,
    reason: 'sale',
    notes: 'Weekly pantry consumption tally',
    createdAt: subDays(5)
  },
  {
    productName: 'All-Purpose Cleaner',
    type: 'in',
    quantity: 12,
    previousQuantity: 30,
    newQuantity: 42,
    reason: 'purchase',
    notes: 'Restock ahead of monthly facility deep clean',
    createdAt: subDays(9)
  },
  {
    productName: 'Cardboard Boxes (Small)',
    type: 'in',
    quantity: 40,
    previousQuantity: 140,
    newQuantity: 180,
    reason: 'purchase',
    notes: 'Replenished packaging inventory for e-commerce orders',
    createdAt: subDays(4)
  },
  {
    productName: 'Steel Sheets',
    type: 'out',
    quantity: 5,
    previousQuantity: 8,
    newQuantity: 3,
    reason: 'sale',
    notes: 'Material dispatched for custom fabrication job #4821',
    createdAt: subDays(6)
  },
  {
    productName: 'LED Light Bulbs',
    type: 'out',
    quantity: 25,
    previousQuantity: 120,
    newQuantity: 95,
    reason: 'sale',
    notes: 'Facilities maintenance request for lighting upgrades',
    createdAt: subDays(2)
  },
  {
    productName: 'Black Pens (Pack of 12)',
    type: 'out',
    quantity: 18,
    previousQuantity: 18,
    newQuantity: 0,
    reason: 'sale',
    notes: 'Administrative supply kits assembled for new hires',
    createdAt: subDays(1)
  }
];

module.exports = {
  users,
  categories,
  suppliers,
  units,
  products,
  stockLogTemplates
};

