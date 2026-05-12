const { Order, OrderStatus } = require('../db/models');

class OrderController {
    async getAll(req, res) {
        try {

            const orders = await Order.findAll({
                include: [
                    {
                        model: OrderStatus,
                        attributes: ['id_status', 'name_status']
                    }
                ],
                order: [['createdAt', 'DESC']]
            });

            return res.json(orders);

        } catch (error) {
            console.error('Ошибка при получении заказов:', error);
            return res.status(500).json({ message: 'Ошибка сервера при получении заказов' });
        }
    }

    async get(req, res) {
        try {
            const { id } = req.params;

            if (!id || isNaN(id)) {
                return res.status(400).json({ message: 'Неверный ID заказа' });
            }

            const orderId = parseInt(id);
            const order = await Order.findByPk(orderId, {
                include: [
                    {
                        model: OrderStatus,
                        attributes: ['id_status', 'name_status']
                    }
                ]
            });

            if (!order) {
                return res.status(404).json({ message: 'Заказ не найден' });
            }

            return res.json(order);

        } catch (error) {
            console.error('Ошибка при получении заказа:', error);
            return res.status(500).json({ message: 'Ошибка сервера при получении заказа' });
        }
    }

    async post(req, res) {
        try {
            const {
                customer_name,
                phone,
                email,
                address,
                order,
                total_amount,
                id_status = 1 
            } = req.body;

            if (!customer_name || customer_name.trim() === '') {
                return res.status(400).json({ message: 'Имя клиента обязательно' });
            }
            if (!phone || phone.trim() === '') {
                return res.status(400).json({ message: 'Телефон обязателен' });
            }
            if (!total_amount || isNaN(total_amount) || parseFloat(total_amount) <= 0) {
                return res.status(400).json({ message: 'Общая сумма должна быть положительным числом' });
            }
            
            let orderArray = [];
            if (order) {
                try {
                    orderArray = JSON.parse(order);
                    if (!Array.isArray(orderArray)) {
                        return res.status(400).json({ message: 'Заказ должен быть массивом товаров' });
                    }
                    if (orderArray.length === 0) {
                        return res.status(400).json({ message: 'Заказ не может быть пустым' });
                    }
                } catch (parseError) {
                    return res.status(400).json({ message: 'Неверный формат данных для заказа' });
                }
            } else {
                return res.status(400).json({ message: 'Товары в заказе обязательны' });
            }

            if (id_status) {
                const status = await OrderStatus.findByPk(id_status);
                if (!status) {
                    return res.status(400).json({ message: 'Статус заказа не найден' });
                }
            }

            const newOrder = await Order.create({
                customer_name: customer_name.trim(),
                phone: phone.trim(),
                email: email ? email.trim() : null,
                address: address ? address.trim() : null,
                order: orderArray,
                total_amount: parseFloat(total_amount),
                id_status: id_status || 1
            });

            return res.status(201).json({
                message: 'Заказ успешно создан',
                order: newOrder
            });

        } catch (error) {
            console.error('Ошибка при создании заказа:', error);

            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({
                    message: 'Ошибка валидации данных',
                    errors: error.errors.map(err => err.message)
                });
            }

            return res.status(500).json({ message: 'Ошибка сервера при создании заказа' });
        }
    }

    async put(req, res) {
        try {
            const { id } = req.params;
            const {
                customer_name,
                phone,
                email,
                address,
                order,
                total_amount,
                id_status
            } = req.body;

            if (!id || isNaN(id)) {
                return res.status(400).json({ message: 'Неверный ID заказа' });
            }

            const orderId = parseInt(id);
            const existingOrder = await Order.findByPk(orderId);
            if (!existingOrder) {
                return res.status(404).json({ message: 'Заказ не найден' });
            }

            const updateData = {};
            if (customer_name && customer_name.trim() !== '') {
                updateData.customer_name = customer_name.trim();
            }
            if (phone && phone.trim() !== '') {
                updateData.phone = phone.trim();
            }
            if (email !== undefined) {
                if (email && email.trim() !== '') {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(email.trim())) {
                        return res.status(400).json({ message: 'Неверный формат email' });
                    }
                    updateData.email = email.trim();
                } else {
                    updateData.email = null;
                }
            }

            if (address !== undefined) {
                updateData.address = address ? address.trim() : null;
            }
            if (order !== undefined) {
                try {
                    const orderArray = JSON.parse(order);
                    if (!Array.isArray(orderArray)) {
                        return res.status(400).json({ message: 'Заказ должен быть массивом товаров' });
                    }
                    
                    if (orderArray.length === 0) {
                        return res.status(400).json({ message: 'Заказ не может быть пустым' });
                    }
                    
                    updateData.order = orderArray;
                } catch (parseError) {
                    return res.status(400).json({ message: 'Неверный формат данных для заказа' });
                }
            }
            if (total_amount !== undefined) {
                if (isNaN(total_amount) || parseFloat(total_amount) <= 0) {
                    return res.status(400).json({ message: 'Общая сумма должна быть положительным числом' });
                }
                updateData.total_amount = parseFloat(total_amount);
            }
            if (id_status !== undefined) {
                if (id_status) {
                    const status = await OrderStatus.findByPk(id_status);
                    if (!status) {
                        return res.status(400).json({ message: 'Статус заказа не найден' });
                    }
                    updateData.id_status = id_status;
                } else {
                    updateData.id_status = 1; 
                }
            }

            await existingOrder.update(updateData);

            const updatedOrder = await Order.findByPk(orderId, {
                include: [
                    {
                        model: OrderStatus,
                        attributes: ['id_status', 'name_status']
                    }
                ]
            });

            return res.json({
                message: 'Заказ успешно обновлен',
                order: updatedOrder
            });

        } catch (error) {
            console.error('Ошибка при обновлении заказа:', error);

            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({
                    message: 'Ошибка валидации данных',
                    errors: error.errors.map(err => err.message)
                });
            }

            return res.status(500).json({ message: 'Ошибка сервера при обновлении заказа' });
        }
    }

    async delete(req, res) {
        try {
            const { id } = req.params;

            if (!id || isNaN(id)) {
                return res.status(400).json({ message: 'Неверный ID заказа' });
            }

            const orderId = parseInt(id);
            const order = await Order.findByPk(orderId);
            
            if (!order) {
                return res.status(404).json({ message: 'Заказ не найден' });
            }

            await order.destroy();

            return res.json({
                message: 'Заказ успешно удален',
                deletedOrderId: orderId
            });

        } catch (error) {
            console.error('Ошибка при удалении заказа:', error);
            return res.status(500).json({ message: 'Ошибка сервера при удалении заказа' });
        }
    }

    async getStatus(req, res) {
        try {
            const statuses = await OrderStatus.findAll();
            return res.json(statuses);
        } catch (error) {
            console.error('Ошибка при получении статусов заказов:', error);
            return res.status(500).json({ message: 'Ошибка сервера при получении статусов заказов' });
        }       
    }

}

module.exports = new OrderController();