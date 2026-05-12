const { PcBuild, Component, ProductStatus } = require('../db/models');
const fs = require('fs').promises;
const { existsSync } = require('fs');
const path = require('path');
const uuid = require('uuid'); 

class PcBuildsController {
    constructor() {
        // Привязываем только существующие методы
        this.getAll = this.getAll.bind(this);
        this.post = this.post.bind(this);
        this.put = this.put.bind(this);
        this.delete = this.delete.bind(this);
        // Если метода get нет ниже по коду, bind для него делать НЕЛЬЗЯ
    }

    // Вспомогательный метод для сохранения файлов
    async saveFiles(reqFiles) {
        if (!reqFiles || !reqFiles.images) return [];
        
        const files = Array.isArray(reqFiles.images) ? reqFiles.images : [reqFiles.images];
        const savedNames = [];

        // Убедись, что папка static существует в корне сервера
        const staticPath = path.resolve(__dirname, '..', 'static');
        
        for (const file of files) {
            const fileName = uuid.v4() + ".jpg";
            const filePath = path.join(staticPath, fileName);
            
            await file.mv(filePath);
            savedNames.push(fileName);
        }
        return savedNames;
    }
    async get(req, res) {
        try {
            const { id } = req.params;
            const build = await PcBuild.findByPk(id, {
                include: [{ model: Component, as: 'Components' }]
            });
            if (!build) return res.status(404).json({ message: 'Сборка не найдена' });
            return res.json(build);
        } catch (error) {
            return res.status(500).json({ message: 'Ошибка сервера' });
        }
    }

    async getAll(req, res) {
        try {
            const builds = await PcBuild.findAll({
                include: [
                    // Здесь оставляем as, так как в моделях он прописан (as: 'Components')
                    { 
                        model: Component, 
                        as: 'Components' 
                    },
                    // А здесь УБИРАЕМ as, потому что в моделях его нет
                    { 
                        model: ProductStatus 
                    }
                ],
                order: [['id_build', 'ASC']]
            });
            return res.json(builds);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: 'Ошибка при получении данных' });
        }
    }

    async post(req, res) {
        try {
            const { name_build, description, total_price, purpose, is_public, components,discount_percent, id_status } = req.body;
            
            // Сохраняем файлы через express-fileupload
            const fileNameList = await this.saveFiles(req.files);

            const newBuild = await PcBuild.create({
                name_build,
                description,
                total_price: parseFloat(total_price) || 0,
                purpose,
                is_public: String(is_public) === 'true',
                images: fileNameList,
                discount_percent: discount_percent || 0,
                id_status:  id_status || 1
            });

            if (components) {
                const parsedComponents = typeof components === 'string' ? JSON.parse(components) : components;
                for (const item of parsedComponents) {
                    await Component.create({
                        name_component: item.name,
                        value_component: item.value,
                        id_build: newBuild.id_build
                    });
                }
            }

            return res.json(newBuild);
        } catch (e) {
            console.error("ОШИБКА POST:", e);
            return res.status(500).json({ message: "Ошибка при создании" });
        }
    }

    async put(req, res) {
        try {
            const { id } = req.params;
            const { name_build, description, total_price, purpose, is_public, components, remove_images, discount_percent, id_status } = req.body;
            
            const build = await PcBuild.findByPk(id);
            if (!build) return res.status(404).json({ message: "Сборка не найдена" });

            let currentImages = Array.isArray(build.images) ? [...build.images] : [];

            if (remove_images) {
                const toRemove = typeof remove_images === 'string' ? JSON.parse(remove_images) : remove_images;
                for (const imgName of toRemove) {
                    const filePath = path.resolve(__dirname, '..', 'static', imgName);
                    if (existsSync(filePath)) await fs.unlink(filePath).catch(() => {});
                }
                currentImages = currentImages.filter(img => !toRemove.includes(img));
            }

            const newFileNames = await this.saveFiles(req.files);
            currentImages = [...currentImages, ...newFileNames];

            await build.update({
                name_build,
                description,
                total_price: parseFloat(total_price) || 0,
                purpose,
                is_public: String(is_public) === 'true',
                images: currentImages,
                discount_percent: discount_percent || 0,
                id_status
            });

            if (components) {
                await Component.destroy({ where: { id_build: id } });
                const parsedComponents = typeof components === 'string' ? JSON.parse(components) : components;
                for (const item of parsedComponents) {
                    await Component.create({
                        name_component: item.name,
                        value_component: item.value,
                        id_build: id
                    });
                }
            }
            return res.json(build);
        } catch (e) {
            console.error("ОШИБКА PUT:", e);
            return res.status(500).json({ message: "Ошибка при обновлении" });
        }
    }

    async delete(req, res) {
        try {
            const { id } = req.params;
            const build = await PcBuild.findByPk(id);
            if (build && build.images) {
                for (const imgName of build.images) {
                    const filePath = path.resolve(__dirname, '..', 'static', imgName);
                    if (existsSync(filePath)) await fs.unlink(filePath).catch(() => {});
                }
            }
            await PcBuild.destroy({ where: { id_build: id } });
            return res.json({ message: "Удалено" });
        } catch (e) {
            return res.status(500).json({ message: "Ошибка при удалении" });
        }
    }
}

module.exports = new PcBuildsController();