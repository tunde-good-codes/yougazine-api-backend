'use strict';
const ShippingAddressCollection = require('../../../collections/shipping_address');
const mongoose = require('mongoose');
const moment = require('moment');

class ShippingAddressModel {
  constructor() {}

  createShippingAddress(user_id, data, callback) {
    let newShippingAddressData = new ShippingAddressCollection({
      user_id: user_id,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      name: data.name,
      country: data.country,
      state: data.state,
      address: data.address,
      addressType: data.title,
      city: data.city,
      pincode: data.pincode,
      phone: data.phone,
      latitude: data.latitude,
      longitude: data.longitude,
      created_at: moment().format('YYYY-MM-DD HH:mm:ss')
    });

    newShippingAddressData.save((err, result) => {
      if (err) {
        console.log(err);
        return callback(err);
      }
      return callback(null, {
        message: 'Shipping Address created successfully.',
        data: result
      });
    });
  }

  getAllShippingAddress(user_id, callback) {
    ShippingAddressCollection.aggregate(
      [
        {
          $match: {
            $and: [{ user_id: mongoose.Types.ObjectId(user_id) }]
          }
        },

        {
          $project: {
            _id: 1,
            user_id: 1,
            first_name: 1,
            last_name: 1,
            name: 1,
            email: 1,
            country: 1,
            state: 1,
            address: 1,
            addressType: 1,
            city: 1,
            pincode: 1,
            phone: 1,
            latitude: 1,
            longitude: 1,
            created_at: 1,
            updated_at: 1
          }
        }
      ],
      function (err, result) {
        if (err) {
          return callback(err);
        }

        if (result) {
          // result.__v = undefined;
          return callback(null, {
            message: 'All Shipping Address fetched successfully',
            data: result
          });
        }
      }
    );
  }

  getShippingAddress(id, callback) {
    ShippingAddressCollection.aggregate(
      [
        {
          $match: {
            $and: [{ _id: mongoose.Types.ObjectId(id) }]
          }
        },

        {
          $project: {
            _id: 1,
            user_id: 1,
            first_name: 1,
            last_name: 1,
            name: 1,
            email: 1,
            country: 1,
            state: 1,
            address: 1,
            addressType: 1,
            city: 1,
            pincode: 1,
            phone: 1,
            latitude: 1,
            longitude: 1,
            created_at: 1,
            updated_at: 1
          }
        }
      ],
      function (err, result) {
        if (err) {
          return callback(err);
        }

        if (result) {
          // result.__v = undefined;
          return callback(null, {
            message: `Shipping Address fetched Successfully`,
            data: result
          });
        }
      }
    );
  }

  updateShippingAddress(user_id, data, callback) {
    let shippingAddressUpdate = {
      user_id: user_id,
      first_name: data.first_name || '',
      last_name: data.last_name || '',
      name: data.name,
      email: data.email,
      country: data.country,
      state: data.state,
      address: data.address,
      addressType: data.addressType,
      city: data.city,
      pincode: data.pincode,
      phone: data.phone,
      latitude: data.latitude,
      longitude: data.longitude,
      updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
    };
    ShippingAddressCollection.findByIdAndUpdate(
      { _id: data.id },
      shippingAddressUpdate,
      (err, result) => {
        if (err) {
          return callback(err);
        }

        if (result) {
          ShippingAddressCollection.findOne(
            { _id: data.id },
            (err, shippingAddressResult) => {
              if (err) {
                return callback(err);
              }
              return callback(null, {
                message: 'Shipping Address updated successfully.',
                data: shippingAddressResult
              });
            }
          );
        }
      }
    );
  }

  deleteShippingAddress(data, callback) {
    ShippingAddressCollection.deleteOne({ _id: data.id }, (err, result) => {
      if (err) {
        return callback(err);
      }

      if (result) {
        return callback(null, {
          message: 'Shipping Address deleted successfully.'
        });
      }
    });
  }
}

module.exports = ShippingAddressModel;
