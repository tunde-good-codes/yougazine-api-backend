"use strict";
const multer = require("multer");
const AWS = require("aws-sdk");
const config = require("./../../../config");
const BUCKET_NAME = config.aws.bucket;
const IAM_USER_KEY = config.aws.access_key;
const IAM_USER_SECRET = config.aws.secret_key;
const AWS_REGION = config.aws.region;

class UploadModel {
  constructor() {}

  getSignedUrl(url, callback) {
    AWS.config.update({
      accessKeyId: IAM_USER_KEY,
      secretAccessKey: IAM_USER_SECRET,
      region: AWS_REGION,
      signatureVersion: "v4",
    });
    const s3bucket = new AWS.S3();

    const signedUrl = s3bucket.getSignedUrl("getObject", {
      Bucket: "yougazine-stage",
      Key: url.split(".com/")[1],
      Expires: 60 * 60 * 2,
    });
    callback(signedUrl);
  }

  uploadImage(folder, data, callback) {
    let storage = multer.memoryStorage({
      destination: function (req, file, callback) {
        callback(null, "");
      },
    });

    let upload = multer({ storage: storage }).single("file");

    const file = data;

    let s3bucket = new AWS.S3({
      accessKeyId: IAM_USER_KEY,
      secretAccessKey: IAM_USER_SECRET,
      Bucket: BUCKET_NAME,
    });

    const checkBucketExists = async (bucket) => {
      const s3 = new AWS.S3();
      const options = {
        Bucket: bucket,
      };
      try {
        await s3.headBucket(options).promise();
        return true;
      } catch (error) {
        if (error.statusCode === 404) {
          return false;
        }
        throw error;
      }
    };

    if (checkBucketExists) {
      let BucketPath = BUCKET_NAME + "/" + folder;

      let response = [];
      file.map((item) => {
        let params = {
          Bucket: BucketPath,
          // Key: item.originalname,
          Key: Date.now() + "." + item.originalname.split(".")[1],
          Body: item.buffer,
          ACL: "private",
        };
        s3bucket.upload(params, function (err, data) {
          console.log("errr>>>>>>", err);
          console.log("data>>>>>>>>", data);
          if (err) {
            callback(err);
          } else {
            response.push(data);
            if (response.length === file.length) {
              callback(null, data);
            }
          }
        });
      });
    } else {
      s3bucket.createBucket(function () {
        let BucketPath = BUCKET_NAME + "/" + folder;

        let response = [];
        file.map((item) => {
          let params = {
            Bucket: BucketPath,
            //Key: item.originalname,
            Key: Date.now() + "." + item.originalname.split(".")[1],
            Body: item.buffer,
            ACL: "private",
          };
          s3bucket.upload(params, function (err, data) {
            console.log("errr>>>>>>", err);
            console.log("data>>>>>>>>", data);
            if (err) {
              callback(err);
            } else {
              response.push(data);
              if (response.length === file.length) {
                callback(null, data);
              }
            }
          });
        });
      });
    }
  }

  uploadMultipleImage(folder, data, callback) {
    let storage = multer.memoryStorage({
      destination: function (req, file, callback) {
        callback(null, "");
      },
    });

    let upload = multer({ storage: storage }).single("file");

    const file = data;
    let s3bucket = new AWS.S3({
      accessKeyId: IAM_USER_KEY,
      secretAccessKey: IAM_USER_SECRET,
      Bucket: BUCKET_NAME,
    });

    s3bucket.createBucket(function () {
      let BucketPath = BUCKET_NAME + "/" + folder;

      let response = [];

      file.map((item) => {
        let params = {
          Bucket: BucketPath,
          //Key: item.originalname,
          Key: Date.now() + "." + item.originalname.split(".")[1],
          Body: item.buffer,
          ACL: "private",
          //ACL: 'public-read',
        };
        s3bucket.upload(params, function (err, data) {
          if (err) {
            callback(err);
          } else {
            response.push(data);
            if (response.length === file.length) {
              callback(null, response);
            }
          }
        });
      });
    });
  }

  deleteImage(folder, image, callback) {
    let s3bucket = new AWS.S3({
      accessKeyId: IAM_USER_KEY,
      secretAccessKey: IAM_USER_SECRET,
      Bucket: BUCKET_NAME,
    });

    let BucketPath = BUCKET_NAME + "/" + folder;
    console.log(BucketPath);

    let params = {
      Bucket: BucketPath,
      Key: image.split("/").slice(-1)[0],
    };

    s3bucket.deleteObject(params, function (err, data) {
      if (err) {
        console.log(err);
        callback(err);
      } else {
        callback(null, data);
      }
    });
  }

  uploadBuffer(folder, files, callback) {
    let s3bucket = new AWS.S3({
      accessKeyId: IAM_USER_KEY,
      secretAccessKey: IAM_USER_SECRET,
      Bucket: BUCKET_NAME,
    });

    const checkBucketExists = async (bucket) => {
      const s3 = new AWS.S3();
      const options = { Bucket: bucket };
      try {
        await s3.headBucket(options).promise();
        return true;
      } catch (error) {
        if (error.statusCode === 404) {
          return false;
        }
        throw error;
      }
    };

    const createBucketIfNotExists = async (bucket) => {
      const bucketExists = await checkBucketExists(bucket);
      if (!bucketExists) {
        await s3bucket.createBucket({ Bucket: bucket }).promise();
      }
    };

    const uploadFiles = async () => {
      const BucketPath = `${BUCKET_NAME}/${folder}`;
      let uploadedFiles = [];
      let uploadErrors = [];

      const uploadPromises = files.map(async (item) => {
        const params = {
          Bucket: BucketPath,
          Key: `${Date.now()}.${folder}/${item.originalname}`,
          Body: item.buffer,
          ACL: "private",
          ContentType: "image/png",
        };
        try {
          const data = await s3bucket.upload(params).promise();
          console.log("File uploaded successfully:", data);
          uploadedFiles.push(data);
        } catch (err) {
          console.error("Error uploading file:", err);
          uploadErrors.push(err);
        }
      });

      await Promise.all(uploadPromises);

      if (uploadErrors.length > 0) {
        callback(uploadErrors[0], null);
      } else {
        callback(null, uploadedFiles);
      }
    };

    createBucketIfNotExists(BUCKET_NAME)
      .then(uploadFiles)
      .catch((error) => {
        console.error("Error creating bucket:", error);
        callback(error, null);
      });
  }
}

module.exports = UploadModel;
