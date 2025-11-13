const User = require('../models/User');
const Category = require('../models/Category');
const Supplier = require('../models/Supplier');
const Unit = require('../models/Unit');
const Product = require('../models/Product');
const StockLog = require('../models/StockLog');
const {
  users,
  categories,
  suppliers,
  units,
  products,
  stockLogTemplates
} = require('./demoData');

const ensureDemoUsers = async () => {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return User.find({ role: { $in: ['admin', 'staff'] } });
  }

  const createdUsers = await User.insertMany(users);
  return createdUsers;
};

const ensureDemoCategories = async () => {
  const existingCategories = await Category.countDocuments();
  if (existingCategories > 0) {
    return Category.find({});
  }

  return Category.insertMany(categories);
};

const ensureDemoSuppliers = async () => {
  const existingSuppliers = await Supplier.countDocuments();
  if (existingSuppliers > 0) {
    return Supplier.find({});
  }

  return Supplier.insertMany(suppliers);
};

const ensureDemoUnits = async () => {
  const existingUnits = await Unit.countDocuments();
  if (existingUnits > 0) {
    return Unit.find({});
  }

  return Unit.insertMany(units);
};

const ensureDemoProducts = async ({
  categoryDocs,
  supplierDocs,
  unitDocs
}) => {
  const existingProducts = await Product.countDocuments();
  if (existingProducts > 0) {
    return Product.find({});
  }

  const categoryMap = new Map(categoryDocs.map((category) => [category.name, category._id]));
  const supplierMap = new Map(supplierDocs.map((supplier) => [supplier.name, supplier._id]));
  const unitMap = new Map(unitDocs.map((unit) => [unit.abbreviation, unit._id]));

  const productsWithRefs = products.map((product) => {
    const categoryId = categoryMap.get(product.categoryName);
    const supplierId = supplierMap.get(product.supplierName);
    const unitId = unitMap.get(product.unitAbbreviation);

    if (!categoryId || !supplierId || !unitId) {
      throw new Error(`Missing reference for product ${product.name}`);
    }

    return {
      name: product.name,
      quantity: product.quantity,
      minQuantity: product.minQuantity,
      price: product.price,
      cost: product.cost,
      location: product.location,
      description: product.description,
      category: categoryId,
      supplier: supplierId,
      unit: unitId
    };
  });

  return Product.insertMany(productsWithRefs);
};

const ensureSupplierAssignments = async (productDocs) => {
  if (!productDocs.length) return;

  const supplierProductsMap = new Map();

  productDocs.forEach((productDoc) => {
    const supplierId = productDoc.supplier?.toString();
    if (!supplierId) return;
    if (!supplierProductsMap.has(supplierId)) {
      supplierProductsMap.set(supplierId, []);
    }
    supplierProductsMap.get(supplierId).push(productDoc._id);
  });

  const updatePromises = Array.from(supplierProductsMap.entries()).map(([supplierId, productIds]) =>
    Supplier.findByIdAndUpdate(
      supplierId,
      { productsSupplied: productIds },
      { new: true }
    )
  );

  await Promise.all(updatePromises);
};

const ensureStockLogs = async ({ productDocs, userDocs }) => {
  const existingLogs = await StockLog.countDocuments();
  if (existingLogs > 0) {
    return;
  }

  const adminUser = userDocs.find((user) => user.role === 'admin');
  if (!adminUser) {
    throw new Error('Admin user is required to seed stock logs');
  }

  const productMap = new Map(productDocs.map((product) => [product.name, product._id]));

  const stockLogs = stockLogTemplates
    .map((template) => {
      const productId = productMap.get(template.productName);
      if (!productId) return null;

      return {
        product: productId,
        type: template.type,
        quantity: template.quantity,
        previousQuantity: template.previousQuantity,
        newQuantity: template.newQuantity,
        reason: template.reason,
        notes: template.notes,
        performedBy: adminUser._id,
        createdAt: template.createdAt,
        updatedAt: template.createdAt
      };
    })
    .filter(Boolean);

  if (stockLogs.length) {
    await StockLog.insertMany(stockLogs);
  }
};

const ensureDemoData = async () => {
  const userDocs = await ensureDemoUsers();
  const categoryDocs = await ensureDemoCategories();
  const supplierDocs = await ensureDemoSuppliers();
  const unitDocs = await ensureDemoUnits();
  const productDocs = await ensureDemoProducts({ categoryDocs, supplierDocs, unitDocs });

  await ensureSupplierAssignments(await Product.find({}));
  await ensureStockLogs({ productDocs: await Product.find({}), userDocs: await User.find({}) });

  return {
    users: await User.countDocuments(),
    categories: await Category.countDocuments(),
    suppliers: await Supplier.countDocuments(),
    units: await Unit.countDocuments(),
    products: await Product.countDocuments(),
    stockLogs: await StockLog.countDocuments()
  };
};

module.exports = {
  ensureDemoData
};

