'use strict';
const { HttpCodes } = require('./../../../helpers/response');
const CartV2Model = require('./../../../collections/CartV2Model');

const CreateCart = async (req, res) => {
  const userId = req.user.id;

  try {
    const { templateId, templateCoverId } = req.body;

    if (!templateId || !templateCoverId) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Invalid data' });
    }

    const cart = await (
      await CartV2Model.create({
        user: userId,
        template: templateId,
        templateCover: templateCoverId
      })
    )
      .populate([
        {
          path: 'user',
          select: '-password'
        },
        {
          path: 'template'
        }
      ])
      .execPopulate();

    return res.status(HttpCodes.CREATED).json({ cart });
  } catch (error) {
    console.log('ERROR CREATING CART', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const GetAllCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const carts = await CartV2Model.find({ user: userId })
      .populate([
        {
          path: 'user',
          select: '-password'
        },
        {
          path: 'template'
        },
        {
          path: 'templateCover'
        }
      ])
      .exec();

    const price = carts.reduce(
      (acc, cover) => acc + cover.templateCover.price,
      0
    );

    return res.status(HttpCodes.OK).json({ carts, price });
  } catch (error) {
    console.log('ERROR GETTING CARTS', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const DeleteCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!id) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Invalid data' });
    }

    const cartItemCheck = await CartV2Model.findOne({ _id: id, user: userId });

    if (!cartItemCheck) {
      return res.status(HttpCodes.FORBIDDEN).json({
        message:
          'Cart item not found or you do not have permission to delete it'
      });
    }

    const cartItem = await CartV2Model.findOneAndDelete({
      _id: id,
      user: userId
    });

    if (!cartItem) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Cart item not found' });
    }

    return res.status(HttpCodes.OK).json({ message: 'Cart item deleted' });
  } catch (error) {
    console.log('ERROR DELETING CART ITEM', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const ClearCart = async (req, res) => {
  try {
    const userId = req.user.id;

    await CartV2Model.deleteMany({ user: userId });

    return res.status(HttpCodes.OK).json({ message: 'Cart cleared' });
  } catch (error) {
    console.log('ERROR CLEARING CART', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const UpdateCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { templateId, templateCoverId } = req.body;

    if (!id) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Invalid data' });
    }

    const cartItemCheck = await CartV2Model.findOne({ _id: id, user: userId });

    if (!cartItemCheck) {
      return res.status(HttpCodes.FORBIDDEN).json({
        message:
          'Cart item not found or you do not have permission to update it'
      });
    }

    const updatedData = {};

    if (templateId) {
      updatedData.template = templateId;
    }
    if (templateCoverId) {
      updatedData.templateCover = templateCoverId;
    }
    console.log(updatedData);

    const cartItem = await CartV2Model.findOneAndUpdate(
      { _id: id, user: userId },
      updatedData,
      { new: true }
    ).populate([
      {
        path: 'user',
        select: '-password'
      },
      {
        path: 'template'
      },
      {
        path: 'templateCover'
      }
    ]);

    if (!cartItem) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Cart item not found' });
    }

    return res.status(HttpCodes.OK).json({ cartItem });
  } catch (error) {
    console.log('ERROR UPDATING CART ITEM', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const GetCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const cartItem = await CartV2Model.findOne({
      _id: id,
      user: userId
    }).populate([
      {
        path: 'user',
        select: '-password'
      },
      {
        path: 'template'
      },
      {
        path: 'templateCover'
      }
    ]);

    if (!cartItem) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Cart item not found' });
    }

    return res.status(HttpCodes.OK).json({ cartItem });
  } catch (error) {
    console.log('ERROR GETTING CART ITEM', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

module.exports = {
  CreateCart,
  GetAllCart,
  DeleteCartItem,
  ClearCart,
  UpdateCart,
  GetCart
};
