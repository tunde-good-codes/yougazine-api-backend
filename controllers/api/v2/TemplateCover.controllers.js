const TemplateCover = require('../../../collections/TemplateCoverModel');
const Page = require('../../../collections/page');
const Quantity = require('../../../collections/quantity');
const Size = require('../../../collections/Size');
const OrderType = require('../../../collections/OrderType');
const Binding = require('../../../collections/binding');
const Template = require('../../../collections/template');
const TemplateImages = require('../../../collections/template_images');

const config = require('./../../../config');
const { PageInfo } = require('../../../utils/index');

const AWS = require('aws-sdk');

const s3 = new AWS.S3({
  accessKeyId: config.aws.access_key,
  secretAccessKey: config.aws.secret_key,
  region: config.aws.region
});

const CreateTemplateCover = async (req, res) => {
  const { templateCovers } = req.body;

  if (!templateCovers || templateCovers.length === 0) {
    return res.status(400).json({ message: 'Invalid data' });
  }

  try {
    const createdTemplateCovers = await TemplateCover.insertMany(
      templateCovers
    );
    return res.status(201).json(createdTemplateCovers);
  } catch (error) {
    console.log('ERROR CREATING COVER', error);
    return res.status(500).json({ message: 'An error occured' });
  }
};

const GetTemplateOptions = async (req, res) => {
  try {
    const pages = await Page.find({
      deleted_at: null
    });
    const quantities = await Quantity.find({
      deleted_at: null
    });
    const sizes = await Size.find({
      deleted_at: null
    });
    const orderTypes = await OrderType.find({
      deleted_at: null
    });
    const bindings = await Binding.find({
      deleted_at: null
    });

    return res.status(200).json({
      pages,
      quantities,
      sizes,
      orderTypes,
      bindings
    });
  } catch (error) {
    console.log('ERROR GETTING TEMPLATE OPTIONS', error);
    return res.status(500).json({ message: 'An error occured' });
  }
};

const GetTemplatePrice = async (req, res) => {
  const { pageId, quantityId, sizeId, orderTypeId, bindingId } = req.body;

  if (!pageId || !quantityId || !sizeId || !orderTypeId || !bindingId) {
    return res.status(400).json({ message: 'Invalid data' });
  }

  try {
    const templateCover = await TemplateCover.findOne({
      pages: pageId,
      quantities: quantityId,
      size: sizeId,
      orderType: orderTypeId,
      binding: bindingId,
      deleted_at: null
    })
      .populate('pages')
      .populate('quantities')
      .populate('size')
      .populate('orderType')
      .populate('binding');

    if (!templateCover) {
      return res.status(404).json({ message: 'Template cover not found' });
    }

    return res.status(200).json(templateCover);
  } catch (error) {
    console.log('ERROR GETTING TEMPLATE PRICE', error);
    return res.status(500).json({ message: 'An error occured' });
  }
};

const CreateTemplate = async (req, res) => {
  try {
    const pdf = req.files['pdf'] ? req.files['pdf'][0] : null;
    const cover_image = req.files['cover_image']
      ? req.files['cover_image'][0]
      : null;
    const imageFiles = req.files['template_images']
      ? req.files['template_images']
      : [];

    if (!pdf || !cover_image) {
      return res.status(400).json({ message: 'Invalid data' });
    }

    if (imageFiles.length < 2) {
      return res.status(400).json({ message: 'Invalid data - cover image' });
    }

    const template = req.body;
    const uploadFile = async (file, key) => {
      const uploadParams = {
        Bucket: 'yougazine-prod',
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype
      };
      await s3.upload(uploadParams).promise();
    };

    await uploadFile(pdf, `templates/${pdf.originalname}`);
    await uploadFile(cover_image, `templates/${cover_image.originalname}`);

    for (const image of imageFiles) {
      await uploadFile(image, `templates/images/${image.originalname}`);
    }

    const templateImages = imageFiles.map(
      image => `templates/images/${image.originalname}`
    );

    const newTemplate = await Template.create({
      ...template,
      pdf_file: `templates/${pdf.originalname}`,
      cover_image: `templates/${cover_image.originalname}`
    });

    await TemplateImages.insertMany(
      templateImages.map(image => ({
        template_id: newTemplate._id,
        image
      }))
    );

    return res.status(201).json({ newTemplate });
  } catch (error) {
    console.log('ERROR CREATING TEMPLATE', error);
    return res.status(500).json({ message: 'An error occured' });
  }
};

const GetTemplate = async (req, res) => {
  const { id } = req.params;

  try {
    const template = await Template.findById(id);
    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }
    const templateImages = await TemplateImages.find({ template_id: id });
    return res
      .status(200)
      .json({ ...template._doc, template_images: templateImages });
  } catch (error) {
    console.log('ERROR GETTING TEMPLATE', error);
    return res.status(500).json({ message: 'An error occurred' });
  }
};

const GetAllTemplates = async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  try {
    const templates = await Template.aggregate([
      // Match all templates
      { $match: {} },

      // Sort by created_at field in descending order
      { $sort: { created_at: -1 } },

      // Pagination
      { $skip: skip },
      { $limit: parseInt(limit) },

      // Lookup to join TemplateImages based on template_id
      {
        $lookup: {
          from: 'templateimages', // collection name for TemplateImages
          localField: '_id',
          foreignField: 'template_id',
          as: 'templateImages'
        }
      }
    ]);

    const total = await Template.countDocuments();
    const pageInfo = PageInfo(total, limit, parseInt(page));

    return res.status(200).json({
      templates,
      pageInfo
    });
  } catch (error) {
    console.log('ERROR GETTING TEMPLATES', error);
    return res.status(500).json({ message: 'An error occurred' });
  }
};

const UpdateTemplate = async (req, res) => {
  const { id } = req.params;

  try {
    const template = await Template.findById(id);
    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }

    const pdf = req.files['pdf'] ? req.files['pdf'][0] : null;
    const cover_image = req.files['cover_image']
      ? req.files['cover_image'][0]
      : null;
    const imageFiles = req.files['template_images']
      ? req.files['template_images']
      : [];

    const templateData = req.body;
    Object.assign(template, templateData);

    const uploadFile = async (file, key) => {
      const uploadParams = {
        Bucket: 'yougazine-prod',
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype
      };
      await s3.upload(uploadParams).promise();
    };

    if (pdf) {
      await uploadFile(pdf, `templates/${pdf.originalname}`);
      template.pdf_file = `templates/${pdf.originalname}`;
    }

    if (cover_image) {
      await uploadFile(cover_image, `templates/${cover_image.originalname}`);
      template.cover_image = `templates/${cover_image.originalname}`;
    }

    if (imageFiles.length > 0) {
      for (const image of imageFiles) {
        await uploadFile(image, `templates/images/${image.originalname}`);
      }

      const templateImages = imageFiles.map(
        image => `templates/images/${image.originalname}`
      );

      await TemplateImages.deleteMany({ template_id: id });
      await TemplateImages.insertMany(
        templateImages.map(image => ({
          template_id: id,
          image
        }))
      );
    }

    return res.status(200).json(template);
  } catch (error) {
    console.log('ERROR UPDATING TEMPLATE FILES', error);
    return res.status(500).json({ message: 'An error occurred' });
  }
};

const DeleteTemplate = async (req, res) => {
  const { id } = req.params;

  try {
    const deletedTemplate = await Template.findByIdAndDelete(id);
    if (!deletedTemplate) {
      return res.status(404).json({ message: 'Template not found' });
    }
    return res.status(200).json({ message: 'Template deleted successfully' });
  } catch (error) {
    console.log('ERROR DELETING TEMPLATE', error);
    return res.status(500).json({ message: 'An error occurred' });
  }
};

module.exports = {
  CreateTemplateCover,
  GetTemplateOptions,
  GetTemplatePrice,
  CreateTemplate,
  GetTemplate,
  GetAllTemplates,
  UpdateTemplate,
  DeleteTemplate
};
