const { isValidObjectId } = require("mongoose");
const { sendNotification } = require("../middlewares/firebaseAdmin");
const sendResponse = require("../utils/response")

const { User } = require("../models/User");
const { Notification } = require("../models/NotificationModel");

const notifyCtrl = {}


notifyCtrl.saveFCMToken = async (req, res) => {
    try {
        const { userId, token } = req.body;
        console.log(req.body);

        if (!token?.trim()) {
            return sendResponse(res, 200, false, "Invalid token", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid token."
            })

        }

        const user = await User.findById(userId);

        if (!user) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }


        if (!Array.isArray(user?.fcmTokens)) {
            user.fcmTokens = [];
        }

        if (!user?.fcmTokens?.includes(token)) {
            user.fcmTokens.push(token);
            await user.save();
        }

        return sendResponse(res, 200, true, "success", null, null)

    } catch (error) {
        console.log(error);
        return sendResponse(res, 500, false, "Error saving token", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
};


notifyCtrl.notificationSender = async (req, res) => {
    try {
        const { userId, title, body, notificationType, route } = req.body;
        console.log(req.body)

        const user = await User.findById(userId);

        if (!user) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })

        }

        const createObj = {
            userId,
            notificationType,
            title: title,
            body: body,
            route
        }

        const notification = await Notification.create(createObj)

        console.log({ 'saved notification': notification })

        if (!notification) {
            return sendResponse(res, 200, false, "Failed to save notification", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
            }


        // Live Notification sending part
        const tokens = user?.fcmTokens;
        if (!(Array.isArray(tokens) && tokens?.length)) { 
            return sendResponse(res, 200, false, "FCM Token Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "FCM Token Not found."
            })
        }

        const payload = {
            notification: {
                title: title,
                body: body,
            },
            data: {
                docId: String(notification?._id),
                userId,
                notificationType,
                route
            },
        };


        const sendPromises = tokens.map(token =>
            sendNotification({ ...payload, token })
        );

        const responses = await Promise.all(sendPromises);

        responses.forEach((response, index) => {
            if (!response) {
                console.log(`Failed to send notification to token: ${tokens[index]} for user ID: ${user._id}`);
            } else {
                console.log(`Successfully sent message to token: ${tokens[index]} for user ID: ${user._id}`, response);
            }
        });

    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Failed to sent Notification", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


notifyCtrl.getSingleNotification = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)){
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const notification = await Notification.findById(id)

        if (!notification) { 
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { notification }, null)
    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        });
    }
}

notifyCtrl.getUserNotifications = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)){
            return sendResponse(res, 200, false, "Invalid id", null, {
               "statusCode": 400,
               "code": "BAD_REQUEST",
               "details": "Invalid id."
           })
        }

        const filters = { userId: id }

        const { readStatus, notificationType } = req.query;

        if (readStatus) {
            if (readStatus === 'read') {
                filters.isRead = true;
            }
            else if (readStatus === 'unread') {
                filters.isRead = false;
            }
        }

        if (notificationType) {
            filters.notificationType = notificationType;
        }

        const notification = await Notification.find(filters)

        return sendResponse(res, 200, true, "success", { notification }, null)
    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        });
    }
}

notifyCtrl.alterReadStatus = async (req, res) => {
    try {
        const { selected, status, userId } = req.body;

        if (!Array.isArray(selected)) { 
            return sendResponse(res, 200, false, "Selected is not an array", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Selected is not an array."
            })
        }

        const validArray = selected?.length && selected.every(item => isValidObjectId(item))
        if (!validArray) { 
            return sendResponse(res, 200, false, "Invalid Id/s", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid Id/s."
            })

        }

        if (!['read', 'unread']?.includes(status)) { 
            return sendResponse(res, 200, false, "Invalid status", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid status."
            })
        }

        const filter = {}
        if (status === 'read') { filter.isRead = true }
        else if (status === 'unread') { filter.isRead = false }

        const updatedDocuments = await Notification.updateMany({ _id: { $in: selected } },
            { $set: filter }, { new: true }
        )

        console.log({ updatedDocuments })
        if (!updatedDocuments?.modifiedCount) { 
            return sendResponse(res, 200, false, "Unable to update status", null, {
                "statusCode": 409,
                "code": "BAD_REQUEST",
                "details": "Unable to update status."
            })
        }

        const notifications = await Notification.find({ userId })

        return sendResponse(res, 200, true, "success", { notification: notifications }, null)
    } catch (error) {
        console.log(error)

        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


// send multiple notifications
notifyCtrl.mutipleNotificationsSender = async (req, res) => {
    try {
        const { userIdList, title, body, notificationType, route } = req.body;
        console.log(req.body);

        if (!Array.isArray(userIdList) || !userIdList.length) {
            return sendResponse(res, 200, false, "userIdList is required", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "userIdList is required and should be a non-empty array."
            })
        }

        const users = await User.find({ _id: { $in: userIdList } })

        const notifications = [];
        const failedUsers = [];

        for (const user of users) {
            const createObj = {
                userId: user._id,
                notificationType,
                title: title,
                body: body,
                route
            };

            const notification = await Notification.create(createObj);
            notifications.push(notification);

            if (!notification) {
                failedUsers.push(user._id);
                continue;
            }

            const tokens = user?.fcmTokens;
            if (!(Array.isArray(tokens) && tokens.length)) {
                failedUsers.push(user._id);
                continue;
            }

            // Send notifications to all tokens for the user
            const payload = {
                notification: {
                    title: title,
                    body: body,
                },
                data: {
                    docId: String(notification?._id),
                    userId: String(user._id),
                    notificationType,
                    route
                }
            };

            const sendPromises = tokens.map(token =>
                sendNotification({ ...payload, token })
            );

            const responses = await Promise.all(sendPromises);

            responses.forEach((response, index) => {
                if (!response) {
                    console.log(`Failed to send notification to token: ${tokens[index]} for user ID: ${user._id}`);
                } else {
                    console.log(`Successfully sent message to token: ${tokens[index]} for user ID: ${user._id}`, response);
                }
            });
        }

        if (failedUsers.length) {
            console.log(`Failed to process notifications for user IDs: ${failedUsers.join(', ')}`);
        }

        return sendResponse(res, 200, true, "success", null, null)
    } catch (error) {
        console.log(error);
        return sendResponse(res, 500, false, "Failed to process notifications", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
};


module.exports = { notifyCtrl }