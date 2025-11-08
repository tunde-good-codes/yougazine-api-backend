"use strict";
const { Response, HttpCodes } = require("./../../../helpers/response");
const CartModel = require("./../../../models/api/v1/cart");

class CartController {
  constructor() {
    this.createCart = this.createCart.bind(this);
    this.getAllCart = this.getAllCart.bind(this);
    this.deleteCartItem = this.deleteCartItem.bind(this);
    this.clearCart = this.clearCart.bind(this);
    this.cart = new CartModel();
  }

  /**
   * New Cart
   * @param req
   * @param res
   */
  createCart(req, res) {
    let response = new Response(req, res);
    this.cart.createCart(req.user.id, req.body, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  getAllCart(req, res) {
    let response = new Response(req, res);
    this.cart.getAllCart(req.user.id, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  deleteCartItem(req, res) {
    let response = new Response(req, res);
    this.cart.deleteCartItem(req.params, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  clearCart(req, res) {
    let response = new Response(req, res);
    this.cart.clearCart(req.user.id, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }
}

module.exports = CartController;
