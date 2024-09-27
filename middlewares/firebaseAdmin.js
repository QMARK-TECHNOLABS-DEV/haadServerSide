const admin = require('firebase-admin');
const serviceAccount = require('../haad-4d6fa-firebase-adminsdk-f0pp1-c5779e7986.json');

// Initialize Firebase Admin SDK
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });


module.exports = {admin}