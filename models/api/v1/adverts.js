"use strict";
const AdvertsSchema = require("../../../collections/adverts");
const UploadModel = require("./upload");

class AdvertsModel {
  constructor() {
    this.upload = new UploadModel();
  }

  async createAdvert(data, file) {
    return new Promise((resolve, reject) => {
      this.upload.uploadImage("adverts", file, async (err, uploadedFile) => {
        if (err) {
          reject(err);
          return;
        }

        try {
          const newAds = new AdvertsSchema({
            title: data.title,
            file: uploadedFile.Key,
            type: data.type,
            redirectUrl: data.redirectUrl,
          });
          await newAds.save();

          resolve(newAds);
        } catch (error) {
          console.error("Error in createAdvert process:", error);
          reject(error);
        }
      });
    });
  }

  async getAllAdverts(page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;

      const adverts = await AdvertsSchema.find().skip(skip).limit(limit);

      if (adverts.length === 0) {
        return {
          adverts: [],
          currentPage: page,
          totalPages: 0,
          totalAdverts: 0,
        };
      }

      const processedAdverts = await Promise.all(
        adverts.map(async (advert) => {
          try {
            const signedUrl = await new Promise((resolve, reject) => {
              this.upload.getSignedUrl(
                `https://${process.env.AWS_BUCKET_NAME}.s3.amazonaws.com/${advert.image}`,
                (url) => {
                  resolve(url);
                }
              );
            });

            return { ...advert.toObject(), signedUrl };
          } catch (error) {
            console.error(`Error processing advert ${advert._id}:`, error);
            return null;
          }
        })
      );

      const total = await AdvertsSchema.countDocuments();

      return {
        adverts: processedAdverts.filter(Boolean),
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalAdverts: total,
      };
    } catch (error) {
      console.error("Error in getAllAdverts:", error);
      throw error;
    }
  }

  async deleteAdvert(adsId) {
    try {
      const ads = await AdvertsSchema.findById(adsId);
      if (!ads) {
        throw new Error("ads not found");
      }

      // Delete from S3
      await new Promise((resolve, reject) => {
        this.upload.deleteImage("adverts", ads.file, (err, data) => {
          if (err) reject(err);
          else resolve(data);
        });
      });

      // Delete from database
      await AdvertsSchema.findByIdAndDelete(adsId);

      return { message: "adverts deleted successfully" };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = AdvertsModel;
