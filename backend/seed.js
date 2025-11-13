const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Category = require('./models/Category');
const Supplier = require('./models/Supplier');
const Product = require('./models/Product');
const Unit = require('./models/Unit');
const StockLog = require('./models/StockLog');

dotenv.config();

const {
  users,
  categories,
  suppliers,
  units,
  products
} = require('./utils/demoData');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected for seeding');

    // Seed Users
    const existingUsers = await User.find({});
    if (existingUsers.length === 0) {
      await User.insertMany(users);
      console.log(`✓ Seeded ${users.length} users`);
    } else {
      console.log(`✓ Users already exist (${existingUsers.length} users)`);
    }

    // Seed Categories
    const existingCategories = await Category.find({});
    let categoryDocs = [];
    if (existingCategories.length === 0) {
      categoryDocs = await Category.insertMany(categories);
      console.log(`✓ Seeded ${categories.length} categories`);
    } else {
      categoryDocs = existingCategories;
      console.log(`✓ Categories already exist (${existingCategories.length} categories)`);
    }

    // Seed Suppliers
    const existingSuppliers = await Supplier.find({});
    let supplierDocs = [];
    if (existingSuppliers.length === 0) {
      supplierDocs = await Supplier.insertMany(suppliers);
      console.log(`✓ Seeded ${suppliers.length} suppliers`);
    } else {
      supplierDocs = existingSuppliers;
      console.log(`✓ Suppliers already exist (${existingSuppliers.length} suppliers)`);
    }

    // Seed Units
    const existingUnits = await Unit.find({});
    let unitDocs = [];
    if (existingUnits.length === 0) {
      unitDocs = await Unit.insertMany(units);
      console.log(`✓ Seeded ${units.length} units`);
    } else {
      unitDocs = existingUnits;
      console.log(`✓ Units already exist (${existingUnits.length} units)`);
    }

    // Seed Products (with proper references)
    const existingProducts = await Product.find({});
    if (existingProducts.length === 0) {
      // Assign references to products
      const categoryMap = new Map(categoryDocs.map((category) => [category.name, category._id]));
      const supplierMap = new Map(supplierDocs.map((supplier) => [supplier.name, supplier._id]));
      const unitMap = new Map(unitDocs.map((unit) => [unit.abbreviation, unit._id]));

      const productsWithRefs = products.map((product) => ({
        name: product.name,
        quantity: product.quantity,
        minQuantity: product.minQuantity,
        price: product.price,
        cost: product.cost,
        location: product.location,
        description: product.description,
        category: categoryMap.get(product.categoryName),
        supplier: supplierMap.get(product.supplierName),
        unit: unitMap.get(product.unitAbbreviation)
      }));

      await Product.insertMany(productsWithRefs);
      console.log(`✓ Seeded ${products.length} products`);
    } else {
      console.log(`✓ Products already exist (${existingProducts.length} products)`);
    }

    console.log('✓ Database seeding completed!');
    console.log('Login credentials:');
    console.log('Admin: admin@ims.com / admin123');
    console.log('Staff: staff@ims.com / staff123');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();




