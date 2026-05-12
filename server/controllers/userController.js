// controllers/userController.js
const { User } = require('../db/models');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
require('dotenv').config();

class UserController {
    async checkUser(req, res) {
        try {
            
            const newToken = jwt.sign(
                { 
                    userId: req.user.id,
                    login: req.user.login,
                },
                process.env.JWT_SECRET || 'your-secret-key',
                { expiresIn: '24h' }
            );

            return res.json({
                message: 'Токен обновлен',
                token: newToken,
                user: {
                    id: req.user.id,
                    login: req.user.login
                }
            });

        } catch (error) {
            console.error('Ошибка при проверке пользователя:', error);
            return res.status(500).json({ message: 'Ошибка сервера при проверке пользователя' });
        }
    }

    async login(req, res) {
        try {
            const { login, password } = req.body;

            if (!login || !password) {
                return res.status(400).json({ message: 'Логин и пароль обязательны' });
            }

            const user = await User.findOne({
                where: { login: login.trim() }
            });

            if (!user) {
                return res.status(401).json({ message: 'Неверный логин или пароль' });
            }

            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                return res.status(401).json({ message: 'Неверный логин или пароль' });
            }

            const token = jwt.sign(
                { 
                    userId: user.id_user,
                    login: user.login,
                },
                process.env.JWT_SECRET || 'your-secret-key',
                { expiresIn: '24h' }
            );

            return res.json({
                message: 'Успешная авторизация',
                token: token,
                user: {
                    id: user.id_user,
                    login: user.login
                }
            });

        } catch (error) {
            console.error('Ошибка при авторизации:', error);
            return res.status(500).json({ message: 'Ошибка сервера при авторизации' });
        }
    }
}

module.exports = new UserController();