const { Product, Category, ProductStatus } = require('../db/models');
const fs = require('fs').promises;
const path = require('path');

class ProductController {

    async productStatuses(req, res){
        try {
            const status = await ProductStatus.findAll();
            return res.json(status);
        } catch (error) {
            console.error('Ошибка при получении товаров:', error);
            return res.status(500).json({ message: 'Ошибка сервера' });
        }
    }
    // Получение всех товаров
    async getAll(req, res) {
        try {
            const products = await Product.findAll({
                include: [
                    { model: Category, attributes: ['id_category', 'name_category'] },
                    { model: ProductStatus, attributes: ['id_status', 'name_status'] }
                ],
                order: [['id_product', 'ASC']],
            });
            return res.json(products);
        } catch (error) {
            console.error('Ошибка при получении товаров:', error);
            return res.status(500).json({ message: 'Ошибка сервера' });
        }
    }

    // Получение одного товара
    async get(req, res) {
        try {
            const { id } = req.params;
            const product = await Product.findByPk(id, {
                include: [
                    { model: Category, attributes: ['id_category', 'name_category'] },
                    { model: ProductStatus, attributes: ['id_status', 'name_status'] }
                ]
            });
            if (!product) return res.status(404).json({ message: 'Товар не найден' });
            return res.json(product);
        } catch (error) {
            return res.status(500).json({ message: 'Ошибка сервера' });
        }
    }

    // Создание товара
    async post(req, res) {
        let images = [];
        let uploadedFileNames = [];
        
        try {
            const {
                name_product, description, price,
                discount_percent, id_category, id_status, 
                is_public, specifications 
            } = req.body;

            // Валидация
            if (!name_product?.trim()) return res.status(400).json({ message: 'Название обязательно' });

            // Загрузка фото
            if (req.files && req.files.images) {
                const files = Array.isArray(req.files.images) ? req.files.images : [req.files.images];
                for (const file of files) {
                    const fileName = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
                    const filePath = path.join(__dirname, '..', 'static', fileName);
                    await file.mv(filePath);
                    images.push(`${fileName}`);
                    uploadedFileNames.push(fileName);
                }
            }

            // Создаем товар. specifications уже сохранятся как JSON.
            const product = await Product.create({
                name_product: name_product.trim(),
                description,
                price: parseFloat(price || 0),
                discount_percent: parseInt(discount_percent || 0),
                id_category: id_category || null,
                id_status: id_status || null,
                is_public: is_public === 'true' || is_public === true,
                images: images,
                // Просто парсим массив объектов из строки в JSON
                specifications: specifications ? JSON.parse(specifications) : []
            });

            return res.status(201).json({ message: 'Товар создан', product });

        } catch (error) {
            for (const f of uploadedFileNames) await fs.unlink(path.join(__dirname, '..', 'static', f)).catch(() => {});
            console.error(error);
            return res.status(500).json({ message: 'Ошибка сервера' });
        }
    }

    // Обновление товара
    async put(req, res) {
        let newFileNames = [];
        try {
            const { id } = req.params;
            const {
                name_product, description, price, discount_percent,
                id_category, id_status, is_public, remove_images, specifications
            } = req.body;

            const product = await Product.findByPk(id);
            if (!product) return res.status(404).json({ message: 'Товар не найден' });

            const updateData = {};
            if (name_product) updateData.name_product = name_product.trim();
            if (description !== undefined) updateData.description = description;
            if (price) updateData.price = parseFloat(price);
            if (discount_percent !== undefined) updateData.discount_percent = parseInt(discount_percent);
            if (id_category !== undefined) updateData.id_category = id_category || null;
            if (id_status !== undefined) updateData.id_status = id_status || null;
            if (is_public !== undefined) updateData.is_public = (is_public === 'true' || is_public === true);
            
            // Обновление характеристик — просто заменяем весь массив JSON
            if (specifications) {
                updateData.specifications = JSON.parse(specifications);
            }

            // Логика фото (удаление)
            let currentImages = product.images || [];
            if (remove_images) {
                const removeIndices = JSON.parse(remove_images);
                const imagesToDelete = currentImages.filter((_, idx) => removeIndices.includes(idx));
                currentImages = currentImages.filter((_, idx) => !removeIndices.includes(idx));
                for (const imgPath of imagesToDelete) {
                    const fullPath = path.join(__dirname, '..', imgPath.startsWith('/') ? imgPath.substring(1) : imgPath);
                    await fs.unlink(fullPath).catch(() => {});
                }
            }

            // Добавление новых фото
            if (req.files && req.files.images) {
                const files = Array.isArray(req.files.images) ? req.files.images : [req.files.images];
                for (const file of files) {
                    const fileName = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
                    const filePath = path.join(__dirname, '..', 'static', fileName);
                    await file.mv(filePath);
                    currentImages.push(`${fileName}`);
                    newFileNames.push(fileName);
                }
            }
            updateData.images = currentImages;

            await product.update(updateData);
            return res.json({ message: 'Товар обновлен', product });

        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: 'Ошибка сервера' });
        }
    }

    // Удаление товара
    async delete(req, res) {
        try {
            const { id } = req.params;
            const product = await Product.findByPk(id);
            if (!product) return res.status(404).json({ message: 'Товар не найден' });

            for (const imgPath of (product.images || [])) {
                const fullPath = path.join(__dirname, '..', imgPath.startsWith('/') ? imgPath.substring(1) : imgPath);
                await fs.unlink(fullPath).catch(() => {});
            }

            await product.destroy();
            return res.json({ message: 'Товар удален' });
        } catch (error) {
            return res.status(500).json({ message: 'Ошибка сервера' });
        }
    }
}

module.exports = new ProductController();