const { Component, PcBuild } = require('../db/models');

class ComponentsController {
    async getAll(req, res) {
        try {
            const components = await Component.findAll({
                order: [['id_component', 'ASC']],
                include: [{ model: PcBuild, attributes: ['name_build'] }]
            });
            return res.json(components);
        } catch (error) {
            console.error('Ошибка при получении компонентов:', error);
            return res.status(500).json({ message: 'Ошибка сервера' });
        }
    }

    async post(req, res) {
        try {
            const { name_component, value_component, id_build } = req.body;

            if (!name_component || !value_component || !id_build) {
                return res.status(400).json({ message: 'Все поля (название, значение, ID сборки) обязательны' });
            }

            const build = await PcBuild.findByPk(id_build);
            if (!build) {
                return res.status(404).json({ message: 'Сборка не найдена' });
            }

            const component = await Component.create({
                name_component: name_component.trim(),
                value_component: value_component.trim(),
                id_build
            });

            return res.status(201).json({
                message: 'Компонент добавлен в сборку',
                component
            });
        } catch (error) {
            console.error('Ошибка при создании компонента:', error);
            return res.status(500).json({ message: 'Ошибка сервера' });
        }
    }

    async put(req, res) {
        try {
            const { id } = req.params;
            const { name_component, value_component } = req.body;

            const component = await Component.findByPk(id);
            if (!component) {
                return res.status(404).json({ message: 'Компонент не найден' });
            }

            await component.update({
                name_component: name_component ? name_component.trim() : component.name_component,
                value_component: value_component ? value_component.trim() : component.value_component
            });

            return res.json({
                message: 'Компонент обновлен',
                component
            });
        } catch (error) {
            console.error('Ошибка при обновлении компонента:', error);
            return res.status(500).json({ message: 'Ошибка сервера' });
        }
    }

    async delete(req, res) {
        try {
            const { id } = req.params;
            const component = await Component.findByPk(id);

            if (!component) {
                return res.status(404).json({ message: 'Компонент не найден' });
            }

            await component.destroy();
            return res.json({ message: 'Компонент удален' });
        } catch (error) {
            console.error('Ошибка при удалении компонента:', error);
            return res.status(500).json({ message: 'Ошибка сервера' });
        }
    }
}

module.exports = new ComponentsController();