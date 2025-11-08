"use strict";
const ShareDesignSchema = require("../../../collections/share-design");
const UploadModel = require("./upload");
const fs = require("fs").promises;
const { PDFNet } = require("@pdftron/pdfnet-node");
const sharp = require("sharp");

class ShareDesignModel {
  constructor() {
    this.upload = new UploadModel();
    PDFNet.initialize(
      "demo:ssstudiosdevelopers@gmail.com:7f8030bf0200000000536bb397e29c3178af4d0e2d380e5e4ef2022579"
    );
  }

  async uploadDesign(files, userId) {
    return new Promise((resolve, reject) => {
      const file = files[0];

      this.upload.uploadImage(
        "share-designs",
        files,
        async (err, uploadedFile) => {
          if (err) {
            reject(err);
            return;
          }

          try {
            const doc = await PDFNet.PDFDoc.createFromBuffer(file.buffer);
            await doc.initSecurityHandler();
            const pdfdraw = await PDFNet.PDFDraw.create(92);
            const currPage = await doc.getPage(1);
            await pdfdraw.export(currPage, "buffer.png", "PNG");
            const thumbnailBuffer = await fs.readFile("buffer.png");
            console.log(
              "Thumbnail buffer created, length:",
              thumbnailBuffer.length
            );
            const resizedBuffer = await sharp(thumbnailBuffer)
              .resize({
                width: 1980,
                height: 1080,
                fit: "cover",
                position: "center",
              })
              .toBuffer();

            this.upload.uploadBuffer(
              "share-designs-thumbnails",
              [
                {
                  originalname: "original_thumbnail.png",
                  buffer: thumbnailBuffer,
                },
                {
                  originalname: "resized_thumbnail.png",
                  buffer: resizedBuffer,
                },
              ],
              async (err, data) => {
                if (err) {
                  console.error("Error uploading buffer file:", err);
                  reject(err);
                }

                if (!data || data.length !== 2) {
                  reject(
                    new Error(
                      "Did not receive expected number of upload responses"
                    )
                  );
                  return;
                }

                const originalThumbnail = data.find((item) =>
                  item.Key.includes("original_thumbnail")
                );
                const resizedThumbnail = data.find((item) =>
                  item.Key.includes("resized_thumbnail")
                );

                if (!originalThumbnail || !resizedThumbnail) {
                  reject(
                    new Error(
                      "Could not find both thumbnail keys in the response"
                    )
                  );
                  return;
                }

                const newDesign = new ShareDesignSchema({
                  file: uploadedFile.Key,
                  thumbnail: resizedThumbnail.Key,
                  image: originalThumbnail.Key,
                  fileType: file.mimetype,
                  fileSize: file.size,
                  uploadedBy: userId,
                  user_id: userId,
                });
                await newDesign.save();

                resolve(newDesign);
              }
            );
          } catch (error) {
            console.error("Error in uploadDesign process:", error);
            reject(error);
          }
        }
      );
    });
  }

  async updateDesignDetails(designId, designData) {
    try {
      const updateFields = {};

      // Only add fields to updateFields if they exist in designData
      if (designData.title) updateFields.title = designData.title;
      if (designData.description)
        updateFields.description = designData.description;
      if (designData.isDownloadable !== undefined)
        updateFields.isDownloadable = designData.isDownloadable;
      if (designData.isPublic !== undefined)
        updateFields.isPublic = designData.isPublic;
      if (designData.category) updateFields.category = designData.category;
      if (designData.passwordProtect !== undefined)
        updateFields.passwordProtect = designData.passwordProtect;
      if (designData.password) updateFields.password = designData.password;
      if (designData.removeAds !== undefined)
        updateFields.removeAds = designData.removeAds;
      if (designData.googleAnalytics !== undefined)
        updateFields.googleAnalytics = designData.googleAnalytics;
      if (designData.analyictsCode !== undefined)
        updateFields.analyictsCode = designData.analyictsCode;
      if (designData.schedule) updateFields.schedule = designData.schedule;
      if (designData.title)
        updateFields.url = `https://yougazine.com/en/design/${(
          designData.title || "untitled"
        )
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^\w\-]+/g, "")
          .replace(/\-\-+/g, "-")
          .replace(/^-+/, "")
          .replace(/-+$/, "")}/${designId}`;

      // Always set these fields
      updateFields.isPublished = true;

      const updatedDesign = await ShareDesignSchema.findByIdAndUpdate(
        designId,
        { $set: updateFields },
        { new: true }
      );

      if (!updatedDesign) {
        throw new Error("Design not found");
      }

      return updatedDesign;
    } catch (error) {
      throw error;
    }
  }

  async unPublishDesign(designId) {
    try {
      const updatedDesign = await ShareDesignSchema.findByIdAndUpdate(
        designId,
        {
          isPublished: false,
        },
        { new: true }
      );

      if (!updatedDesign) {
        throw new Error("Design not found");
      }

      return updatedDesign;
    } catch (error) {
      throw error;
    }
  }

  async getDesign(designId) {
    try {
      const design = await ShareDesignSchema.findById(designId);
      if (!design) {
        throw new Error("Design not found");
      }

      // Increment view count
      design.viewCount += 1;
      await design.save();

      // Get signed URL
      const signedUrl = await new Promise((resolve, reject) => {
        this.upload.getSignedUrl(
          `https://${process.env.AWS_BUCKET_NAME}.s3.amazonaws.com/${design.s3Key}`,
          (url) => {
            resolve(url);
          }
        );
      });

      return { ...design.toObject(), signedUrl };
    } catch (error) {
      throw error;
    }
  }

  async getAllDesignsByUserId(userId, page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;
      const designs = await ShareDesignSchema.find({ user_id: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await ShareDesignSchema.countDocuments({ user_id: userId });

      return {
        designs,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalDesigns: total,
      };
    } catch (error) {
      throw error;
    }
  }

  async getDesignByUserId(userId, designId) {
    try {
      const design = await ShareDesignSchema.findOne({
        user_id: userId,
        _id: designId,
      });

      return design ? { ...design.toObject() } : null;
    } catch (error) {
      throw error;
    }
  }

  async deleteDesign(designId) {
    try {
      const design = await this.Design.findById(designId);
      if (!design) {
        throw new Error("Design not found");
      }

      // Delete from S3
      await new Promise((resolve, reject) => {
        this.upload.deleteImage("designs", design.s3Key, (err, data) => {
          if (err) reject(err);
          else resolve(data);
        });
      });

      // Delete from database
      await this.Design.findByIdAndDelete(designId);

      return { message: "Design deleted successfully" };
    } catch (error) {
      throw error;
    }
  }

  async getPublicDesigns(page = 1, limit = 4) {
    try {
      const skip = (page - 1) * limit;
      const designs = await ShareDesignSchema.find({
        isPublic: true,
        isPublished: true,
      })
        .skip(skip)
        .limit(limit);

      const total = await ShareDesignSchema.countDocuments({ isPublic: true });

      return {
        designs,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalDesigns: total,
      };
    } catch (error) {
      console.error("Error in getPublicDesigns:", error);
      throw error;
    }
  }

  async addComment(designId, userId, text) {
    try {
      const design = await ShareDesignSchema.findById(designId);
      if (!design) {
        throw new Error("Design not found");
      }

      design.comments.push({ user: userId, text });
      await design.save();

      return design;
    } catch (error) {
      console.error("Error in addComment:", error);
      throw error;
    }
  }

  async getComments(designId) {
    try {
      const design = await ShareDesignSchema.findById(designId).populate({
        path: "comments.user",
        select: "first_name last_name profile_image",
      });
      if (!design) {
        throw new Error("Design not found");
      }

      return design.comments.map((comment) => ({
        ...comment.toObject(),
        user: {
          first_name: comment.user.first_name,
          last_name: comment.user.last_name,
          profile_image: comment.user.profile_image,
        },
      }));
    } catch (error) {
      console.error("Error in getComments:", error);
      throw error;
    }
  }

  async shutdown() {
    PDFNet.shutdown();
  }

  // Add more methods as needed...
}

module.exports = ShareDesignModel;
