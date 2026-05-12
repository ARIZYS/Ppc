const sequelize = require('./index');
const { DataTypes } = require('sequelize');

// ========== ПОЛЬЗОВАТЕЛЬ ==========
const User = sequelize.define('User', {
    id_user: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    login: { type: DataTypes.STRING(100), unique: true, allowNull: false },
    password: { type: DataTypes.STRING(255), allowNull: false },
}, { tableName: 'users', timestamps: false });

// ========== КАТЕГОРИИ (Для товаров) ==========
const Category = sequelize.define('Category', {
    id_category: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name_category: { type: DataTypes.STRING(100), allowNull: false }
}, { tableName: 'categories', timestamps: false });

// ========== СТАТУС (Акция, Хит, Новинка и т.д.) ==========
const ProductStatus = sequelize.define('ProductStatus', {
    id_status: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name_status: { type: DataTypes.STRING(50), allowNull: false },
}, { tableName: 'product_statuses', timestamps: false });

// ========== ТОВАР ==========
const Product = sequelize.define('Product', {
    id_product: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name_product: { type: DataTypes.STRING(255), allowNull: false },
    description: DataTypes.TEXT,
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    discount_percent: { 
        type: DataTypes.INTEGER, 
        defaultValue: 0, 
        validate: { min: 0, max: 100 } 
    },
    // ВИРТУАЛЬНОЕ ПОЛЕ: Цена со скидкой
    price_with_discount: {
        type: DataTypes.VIRTUAL,
        get() {
            const rawValue = this.getDataValue('price');
            const discount = this.getDataValue('discount_percent');
            return parseFloat((rawValue * (1 - discount / 100)).toFixed(2));
        }
    },
    specifications: { type: DataTypes.JSON, defaultValue: [] },
    is_public: { type: DataTypes.BOOLEAN, defaultValue: true },
    images: { type: DataTypes.JSON, defaultValue: [] },
    id_category: { type: DataTypes.INTEGER, allowNull: true },
    id_status: { type: DataTypes.INTEGER, allowNull: true }
}, { tableName: 'products', timestamps: false });

// ========== СБОРКИ ПК ==========
const PcBuild = sequelize.define('PcBuild', {
    id_build: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name_build: { type: DataTypes.STRING(255), allowNull: false },
    description: DataTypes.TEXT,
    total_price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 }, // Базовая цена (МРЦ)
    discount_percent: { 
        type: DataTypes.INTEGER, 
        defaultValue: 0, 
        validate: { min: 0, max: 100 } 
    },
    // ВИРТУАЛЬНОЕ ПОЛЕ: Итоговая цена сборки
    final_price: {
        type: DataTypes.VIRTUAL,
        get() {
            const rawPrice = this.getDataValue('total_price');
            const discount = this.getDataValue('discount_percent');
            return parseFloat((rawPrice * (1 - discount / 100)).toFixed(2));
        }
    },
    purpose: DataTypes.STRING(100),
    is_public: { type: DataTypes.BOOLEAN, defaultValue: true },
    images: { type: DataTypes.JSON, defaultValue: [] },
    id_status: { type: DataTypes.INTEGER, allowNull: true }
}, { tableName: 'pc_builds', timestamps: false });

// ========== КОМПОНЕНТЫ СБОРКИ ==========
const Component = sequelize.define('Component', {
    id_component: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name_component: { type: DataTypes.STRING(255), allowNull: false },
    value_component: { type: DataTypes.STRING(255), allowNull: false },
    id_build: {
        type: DataTypes.INTEGER, 
        allowNull: true,
        references: { model: 'pc_builds', key: 'id_build' }
    } // Исправлена скобка здесь
}, { tableName: 'components', timestamps: false });

// ========== ЗАКАЗЫ ==========
const OrderStatus = sequelize.define('OrderStatus', {
    id_status: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name_status: { type: DataTypes.STRING(50), allowNull: false }
}, { tableName: 'order_statuses', timestamps: false });

const Order = sequelize.define('Order', {
    id_order: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    customer_name: { type: DataTypes.STRING(100), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    email: { type: DataTypes.STRING(100), validate: { isEmail: true } },
    address: DataTypes.TEXT,
    order: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    total_amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
    id_status: { type: DataTypes.INTEGER, defaultValue: 1 }
}, { tableName: 'orders', timestamps: true });

// ========== УСЛУГИ ==========
const ServiceType = sequelize.define('ServiceType', {
    id_type: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name_type: { type: DataTypes.STRING(100), allowNull: false }
}, { tableName: 'service_types', timestamps: false });

const Service = sequelize.define('Service', {
    id_service: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    customer_name: { type: DataTypes.STRING(100), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    problem_description: DataTypes.TEXT,
    warranty_photo: DataTypes.STRING(255),
    device_photo: DataTypes.STRING(255),
    id_type: { type: DataTypes.INTEGER, allowNull: true },
    id_status: { type: DataTypes.INTEGER, defaultValue: 1 },
}, { tableName: 'services', timestamps: true });

// ========== ОПРЕДЕЛЕНИЕ СВЯЗЕЙ ==========

// 1. Связи Товара
Product.belongsTo(Category, { foreignKey: 'id_category', onDelete: 'SET NULL' });
Category.hasMany(Product, { foreignKey: 'id_category' });

Product.belongsTo(ProductStatus, { foreignKey: 'id_status', onDelete: 'SET NULL' });
ProductStatus.hasMany(Product, { foreignKey: 'id_status' });

// 2. Связи Сборки
PcBuild.belongsTo(ProductStatus, { foreignKey: 'id_status', onDelete: 'SET NULL' });
ProductStatus.hasMany(PcBuild, { foreignKey: 'id_status' });

// 3. Связь Сборка -> Компоненты (Один-ко-многим)
PcBuild.hasMany(Component, { 
    foreignKey: 'id_build', 
    as: 'Components', 
    onDelete: 'CASCADE' 
});
Component.belongsTo(PcBuild, { foreignKey: 'id_build' });

// 4. Связи Заказов
Order.belongsTo(OrderStatus, { foreignKey: 'id_status', onDelete: 'SET NULL' });
OrderStatus.hasMany(Order, { foreignKey: 'id_status' });

// 5. Связи Услуг
Service.belongsTo(ServiceType, { foreignKey: 'id_type', onDelete: 'SET NULL' });
ServiceType.hasMany(Service, { foreignKey: 'id_type' });

Service.belongsTo(OrderStatus, { foreignKey: 'id_status', onDelete: 'SET NULL' });
OrderStatus.hasMany(Service, { foreignKey: 'id_status' });

// ========== ЭКСПОРТ ==========
module.exports = {
    sequelize,
    User,
    Category,
    ProductStatus,
    Product,
    PcBuild,
    Component,
    OrderStatus,
    Order,
    ServiceType,
    Service
};