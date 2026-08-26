const Notification = require('../models/Notification');

const createNotification = async (data) => {
    return Notification.create(data);
};

const notifyEvent = async (event, payload) => {
    console.log(`[Notification Service] Event: ${event} triggered.`);
    
    if (event === 'requestFulfilled') {
        if (payload.request.requesterId) {
            await createNotification({
                userId: payload.request.requesterId,
                title: 'Request Fulfilled',
                message: `Your blood request at ${payload.request.hospitalName} has been marked as fulfilled.`,
                type: 'system'
            });
        }
    }
};

const getUserNotifications = async (userId, page = 1, limit = 20) => {
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { rows: notifications, count: total } = await Notification.findAndCountAll({
        where: { userId },
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset
    });

    return {
        notifications,
        meta: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            totalPages: Math.ceil(total / parseInt(limit))
        }
    };
};

const markAsRead = async (notificationId, userId) => {
    const notification = await Notification.findOne({ where: { id: notificationId, userId }});
    if (notification) {
        await notification.update({ isRead: true });
    }
    return notification;
};

module.exports = {
    createNotification,
    notifyEvent,
    getUserNotifications,
    markAsRead
};
