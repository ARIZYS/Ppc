const {Category, Product } = require('../db/models');

class CategoryController {
    async getAll(req, res) {
        try {
            const categories = await Category.findAll({
                order: [['id_category', 'ASC']]
            });
            
            return res.json(categories);
        } catch (error) {
            console.error('Ошибка при получении категорий:', error);
            return res.status(500).json({ message: 'Ошибка сервера при получении категорий' });
        }
    }

    async post(req, res) {
        try {
            const { name_category } = req.body;
            if (!name_category || name_category.trim() === '') {
                return res.status(400).json({ message: 'Название категории обязательно' });
            }
            const existingCategory = await Category.findOne({ 
                where: { name_category } 
            });
            if (existingCategory) {
                return res.status(400).json({ message: 'Категория с таким названием уже существует' });
            }
            const category = await Category.create({ 
                name_category: name_category.trim() 
            });
            return res.status(201).json({
                message: 'Категория успешно создана',
                category
            });
        } catch (error) {
            console.error('Ошибка при создании категории:', error);
            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({ 
                    message: 'Ошибка валидации данных',
                    errors: error.errors.map(err => err.message)
                });
            }
            return res.status(500).json({ message: 'Ошибка сервера при создании категории' });
        }
    }

    async put(req, res) {
        try {
            const { id } = req.params;
            const { name_category } = req.body;

            if (!id || isNaN(id)) {
                return res.status(400).json({ message: 'Неверный ID категории' });
            }
            if (!name_category || name_category.trim() === '') {
                return res.status(400).json({ message: 'Название категории обязательно' });
            }
            
            const categoryId = parseInt(id);

            const category = await Category.findByPk(categoryId);
            
            if (!category) {
                return res.status(404).json({ message: 'Категория не найдена' });
            }

            if (category.name_category !== name_category) {
                const existingCategory = await Category.findOne({ 
                    where: { name_category } 
                });
                
                if (existingCategory) {
                    return res.status(400).json({ message: 'Категория с таким названием уже существует' });
                }
            }

            await category.update({ 
                name_category: name_category.trim() 
            });
            
            return res.json({
                message: 'Категория успешно обновлена',
                category
            });
            
        } catch (error) {
            console.error('Ошибка при обновлении категории:', error);
            
            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({ 
                    message: 'Ошибка валидации данных',
                    errors: error.errors.map(err => err.message)
                });
            }
            
            return res.status(500).json({ message: 'Ошибка сервера при обновлении категории' });
        }
    }

    async delete(req, res) {
        try {
            const { id } = req.params;

            if (!id || isNaN(id)) {
                return res.status(400).json({ message: 'Неверный ID категории' });
            }
            
            const categoryId = parseInt(id);

            const category = await Category.findByPk(categoryId);
            
            if (!category) {
                return res.status(404).json({ message: 'Категория не найдена' });
            }

            const productsInCategory = await Product.count({
                where: { id_category: categoryId }
            });
            
            if (productsInCategory > 0) {
                return res.status(400).json({ 
                    message: 'Невозможно удалить категорию: в ней есть товары',
                    productsCount: productsInCategory
                });
            }

            await category.destroy();
            
            return res.json({
                message: 'Категория успешно удалена',
                deletedCategoryId: categoryId
            });
            
        } catch (error) {
            console.error('Ошибка при удалении категории:', error);
            
            if (error.name === 'SequelizeForeignKeyConstraintError') {
                return res.status(400).json({ 
                    message: 'Невозможно удалить категорию: она связана с другими данными'
                });
            }
            
            return res.status(500).json({ message: 'Ошибка сервера при удалении категории' });
        }
    }
}

module.exports = new CategoryController();