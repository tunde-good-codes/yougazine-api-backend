'use strict';
const { HttpCodes } = require('./../../../helpers/response');

const ShippingAddressModel = require('./../../../collections/ShippingAddressModelV2');
const { getLocationFromPostalCode } = require('../../../utils/index');

const CreateShippingAddress = async (req, res) => {
  try {
    const userId = req.user.id;

    const { zipPostalCode, ...rest } = req.body;

    if (!zipPostalCode) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Postal code is required' });
    }

    const location = await getLocationFromPostalCode(zipPostalCode);

    if (!location) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Invalid postal code' });
    }

    const { countryName } = location;

    const shippingAddress = await ShippingAddressModel.create({
      ...rest,
      zipPostalCode: zipPostalCode,
      country: countryName,
      user: userId
    });

    return res.status(HttpCodes.OK).json({ shippingAddress });
  } catch (error) {
    console.log('ERROR CREATING SHIPPING ADDRESS', error.message);
    return res.status(HttpCodes.CONFLICT).json({ message: error.message });
  }
};

const GetAllShippingAddresses = async (req, res) => {
  try {
    const userId = req.user.id;

    const shippingAddresses = await ShippingAddressModel.find({ user: userId });

    if (!shippingAddresses.length) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'No shipping addresses found' });
    }

    return res.status(HttpCodes.OK).json({ shippingAddresses });
  } catch (error) {
    console.log('ERROR FETCHING SHIPPING ADDRESSES', error.message);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: error.message });
  }
};

const UpdateShippingAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { zipPostalCode, ...rest } = req.body;

    const shippingAddress = await ShippingAddressModel.findOne({
      _id: id,
      user: userId
    });

    if (!shippingAddress) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Shipping address not found' });
    }

    if (zipPostalCode) {
      const location = await getLocationFromPostalCode(zipPostalCode);

      if (!location) {
        return res
          .status(HttpCodes.BAD_REQUEST)
          .json({ message: 'Invalid postal code' });
      }

      rest.zipPostalCode = zipPostalCode;
      rest.country = location.countryName;
    }

    Object.assign(shippingAddress, rest);
    await shippingAddress.save();

    return res.status(HttpCodes.OK).json({ shippingAddress });
  } catch (error) {
    console.log('ERROR UPDATING SHIPPING ADDRESS', error.message);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: error.message });
  }
};

const DeleteShippingAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const shippingAddress = await ShippingAddressModel.findOneAndDelete({
      _id: id,
      user: userId
    });

    if (!shippingAddress) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Shipping address not found' });
    }

    return res
      .status(HttpCodes.OK)
      .json({ message: 'Shipping address deleted successfully' });
  } catch (error) {
    console.log('ERROR DELETING SHIPPING ADDRESS', error.message);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: error.message });
  }
};

const GetShippingAddressById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const shippingAddress = await ShippingAddressModel.findOne({
      _id: id,
      user: userId
    });

    if (!shippingAddress) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Shipping address not found' });
    }

    return res.status(HttpCodes.OK).json({ shippingAddress });
  } catch (error) {
    console.log('ERROR FETCHING SHIPPING ADDRESS', error.message);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: error.message });
  }
};

const GetPostalCodeDetails = async (req, res) => {
  try {
    const { zipPostalCode } = req.query;

    if (!zipPostalCode) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Postal code is required' });
    }

    const location = await getLocationFromPostalCode(zipPostalCode);

    if (!location) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Invalid postal code' });
    }

    return res.status(HttpCodes.OK).json({ location });
  } catch (error) {
    console.log('ERROR FETCHING POSTAL CODE DETAILS', error.message);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: error.message });
  }
};

module.exports = {
  CreateShippingAddress,
  GetAllShippingAddresses,
  UpdateShippingAddress,
  DeleteShippingAddress,
  GetShippingAddressById,
  GetPostalCodeDetails
};
