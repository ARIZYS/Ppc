const { Service, ServiceType, OrderStatus } = require('../db/models');
const path = require('path');
const fs = require('fs').promises;

class ServiceController {
    // 1. Получение всех заявок с подгрузкой Названия Типа и Названия Статуса
    async getAll(req, res) {
        try {
            const services = await Service.findAll({
                include: [
                    {
                        model: ServiceType,
                        attributes: ['id_type', 'name_type']
                    },
                    {
                        model: OrderStatus,
                        attributes: ['id_status', 'name_status']
                    }
                ],
                order: [['createdAt', 'DESC']]
            });
            
            return res.json(services);
        } catch (error) {
            console.error('Ошибка при получении услуг:', error);
            return res.status(500).json({ message: 'Ошибка сервера при получении услуг' });
        }
    }

    // 2. Создание новой заявки
    async post(req, res) {
        let savedFiles = [];
        try {
            const { 
                customer_name, 
                phone, 
                problem_description, 
                id_type,
                id_status 
            } = req.body;
            
            // Валидация
            if (!customer_name?.trim() || !phone?.trim()) {
                return res.status(400).json({ message: 'Имя и телефон обязательны' });
            }

            const createData = {
                customer_name: customer_name.trim(),
                phone: phone.trim(),
                problem_description: problem_description?.trim() || '',
                id_type: id_type || null,
                id_status: id_status || 1 // По умолчанию первый статус из БД
            };

            // Обработка загрузки файлов
            if (req.files) {
                if (req.files.warranty_photo) {
                    const file = req.files.warranty_photo;
                    const fileName = `${Date.now()}_w_${file.name.replace(/\s+/g, '_')}`;
                    const filePath = path.join(__dirname, '..', 'static', fileName);
                    await file.mv(filePath);
                    createData.warranty_photo = `/static/${fileName}`;
                    savedFiles.push(filePath);
                }
                
                if (req.files.device_photo) {
                    const file = req.files.device_photo;
                    const fileName = `${Date.now()}_d_${file.name.replace(/\s+/g, '_')}`;
                    const filePath = path.join(__dirname, '..', 'static', fileName);
                    await file.mv(filePath);
                    createData.device_photo = `/static/${fileName}`;
                    savedFiles.push(filePath);
                }
            }

            const service = await Service.create(createData);
            
            return res.status(201).json({
                message: 'Заявка успешно создана',
                service
            });
            
        } catch (error) {
            // Если БД упала — удаляем только что загруженные файлы
            for (const f of savedFiles) await fs.unlink(f).catch(() => {});
            console.error('Ошибка при создании:', error);
            return res.status(500).json({ message: 'Ошибка сервера при создании' });
        }
    }

    // 3. Обновление заявки (только по ID статуса)
    async put(req, res) {
        let newFiles = [];
        try {
            const { id } = req.params;
            const { 
                id_status, 
                customer_name, 
                phone, 
                problem_description, 
                id_type 
            } = req.body;
            
            const service = await Service.findByPk(id);
            if (!service) {
                return res.status(404).json({ message: 'Услуга не найдена' });
            }

            const updateData = {};
            
            // Проверка: существует ли такой id_status в таблице OrderStatus
            if (id_status) {
                const statusCheck = await OrderStatus.findByPk(id_status);
                if (!statusCheck) return res.status(400).json({ message: 'Такого статуса не существует' });
                updateData.id_status = id_status;
            }

            if (customer_name) updateData.customer_name = customer_name.trim();
            if (phone) updateData.phone = phone.trim();
            if (problem_description !== undefined) updateData.problem_description = problem_description.trim();
            if (id_type !== undefined) updateData.id_type = id_type;

            // Обработка новых файлов и удаление старых
            if (req.files) {
                const keys = ['warranty_photo', 'device_photo'];
                for (const key of keys) {
                    if (req.files[key]) {
                        const file = req.files[key];
                        const fileName = `${Date.now()}_${key === 'warranty_photo' ? 'w' : 'd'}_${file.name.replace(/\s+/g, '_')}`;
                        const fullPath = path.join(__dirname, '..', 'static', fileName);
                        
                        await file.mv(fullPath);
                        newFiles.push(fullPath);

                        // Удаляем старый файл с диска
                        if (service[key]) {
                            const oldFilePath = path.join(__dirname, '..', service[key]);
                            await fs.unlink(oldFilePath).catch(err => console.log('Старый файл не найден, пропуск'));
                        }
                        
                        updateData[key] = `/static/${fileName}`;
                    }
                }
            }

            await service.update(updateData);
            
            // Возвращаем обновленную запись со всеми связями для фронтенда
            const updated = await Service.findByPk(id, {
                include: [
                    { model: ServiceType, attributes: ['id_type', 'name_type'] },
                    { model: OrderStatus, attributes: ['id_status', 'name_status'] }
                ]
            });

            return res.json({ message: 'Обновлено', service: updated });
            
        } catch (error) {
            for (const f of newFiles) await fs.unlink(f).catch(() => {});
            console.error('Ошибка обновления:', error);
            return res.status(500).json({ message: 'Ошибка сервера' });
        }
    }

    // 4. Удаление заявки и её файлов
    async delete(req, res) {
        try {
            const service = await Service.findByPk(req.params.id);
            if (!service) return res.status(404).json({ message: 'Не найдена' });

            // Удаляем файлы перед удалением записи
            if (service.warranty_photo) await fs.unlink(path.join(__dirname, '..', service.warranty_photo)).catch(() => {});
            if (service.device_photo) await fs.unlink(path.join(__dirname, '..', service.device_photo)).catch(() => {});

            await service.destroy();
            return res.json({ message: 'Удалено успешно' });
        } catch (error) {
            return res.status(500).json({ message: 'Ошибка при удалении' });
        }
    }

    // Доп. методы для выпадающих списков
    async getTypes(req, res) {
        try {
            const types = await ServiceType.findAll();
            return res.json(types);
        } catch (e) { return res.status(500).json({ message: 'Ошибка получения типов' }); }
    }

    async getStatuses(req, res) {
        try {
            const statuses = await OrderStatus.findAll();
            return res.json(statuses);
        } catch (e) { return res.status(500).json({ message: 'Ошибка получения статусов' }); }
    }
}

module.exports = new ServiceController();