const { onRequest } = require('firebase-functions/v2/https');
const app = require('./contact');

exports.contact = onRequest(
  {
    region: 'asia-northeast1',
    secrets: ['EMAIL_USER', 'EMAIL_PASS'],
    maxInstances: 2, // 大量送信されたときの費用を抑える
  },
  app
);
