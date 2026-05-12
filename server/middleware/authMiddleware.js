const jwt = require('jsonwebtoken');
require('dotenv').config();

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Токен не предоставлен' });
        }

        const token = authHeader.split(' ')[1];

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        } catch (error) {
            return res.status(401).json({ message: 'Недействительный токен' });
        }

        req.user = {
            id: decoded.userId,
            login: decoded.login,
        };

        next();
    } catch (error) {
        console.error('Ошибка при проверке авторизации:', error);
        return res.status(500).json({ message: 'Ошибка сервера при проверке авторизации' });
    }
};

module.exports = authMiddleware;