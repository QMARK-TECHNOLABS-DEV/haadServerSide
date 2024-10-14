const admin = require('firebase-admin');
const serviceAccount = require('../haad-4d6fa-firebase-adminsdk-f0pp1-c5779e7986.json');

// Initialize Firebase Admin SDK
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });


const sendNotification = async (payload) => {
    try {
        console.log({payload})

        const response = await admin.messaging().send(payload)

        console.log({fbAdminres: response})
        
        return response;
    } catch (error) {
        console.log(error)
        console.log(error.code)
    }
    
};


module.exports = {admin, sendNotification}