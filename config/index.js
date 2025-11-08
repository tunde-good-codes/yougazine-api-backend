'use strict';

const bucket =
  process.env.NODE_ENV === 'development'
    ? process.env.AWS_DEV_BUCKET
    : process.env.AWS_PROD_BUCKET;
const base_image_url = 'https://' + bucket + '.s3.amazonaws.com/';
module.exports = {
  env: process.env.NODE_ENV || 'development',
  stripe: {
    secret_key: process.env.STRIPE_SECRET
  },
  social: {
    facebook: {
      clientID: process.env.FACEBOOK_ID,
      clientSecret: process.env.FACEBOOK_SECRET,
      callbackURL: process.env.FACEBOOK_CALLBACK_URL
    },
    google: {
      clientID: process.env.GOOGLE_ID,
      clientSecret: process.env.GOOGLE_SECRET
    }
  },
  server: {
    port: process.env.PORT || 3005
  },
  logging: {
    level: process.env.LOG_LEVEL || 'debug'
  },
  db: {
    url: process.env.DB_URL
      ? process.env.DB_URL
      : 'mongodb://localhost:27017/43me-backend'
  },
  mail: {
    host: process.env.MAIL_HOST,
    port: process.env.MAIL_PORT,
    username: process.env.MAIL_USERNAME,
    password: process.env.MAIL_PASSWORD,
    from: process.env.MAIL_FROM
  },
  jwt: {
    key: process.env.JWT_KEY,
    admin: process.env.JWT_ADMIN,
    resetPassword: process.env.JWT_RESET_PASSWORD,
    activation_key: process.env.JWT_ACTIVATION_KEY
  },
  aws: {
    bucket: bucket,
    access_key: process.env.AWS_ACCESS_KEY,
    secret_key: process.env.AWS_SECRET_KEY,
    region: process.env.AWS_REGION,
    base_image_url: process.env.PUBLIC_IMAGE_URL,
    task: base_image_url + 'task/'
  },
  app_purchase: {
    APPLE_SHARED_SECRET: process.env.APPLE_SHARED_SECRET,
    GOOGLE_SERVICE_ACCOUNT_EMAIL: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY:
      process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY,
    ANDROID_PACKAGE_NAME: process.env.ANDROID_PACKAGE_NAME,
    IAP_TEST_MODE: process.env.IAP_TEST_MODE
  }
};
