'use strict';
const { Response, HttpCodes } = require('./../../../helpers/response');
const OrderModel = require('./../../../models/api/v1/order');

class OrderController {
  constructor() {
    this.createOrder = this.createOrder.bind(this);
    this.getAllOrder = this.getAllOrder.bind(this);
    this.updatePayment = this.updatePayment.bind(this);
    this.getOrder = this.getOrder.bind(this);
    this.getAllOrdersAdmin = this.getAllOrdersAdmin.bind(this);
    this.getOrderAdmin = this.getOrderAdmin.bind(this);
    this.getQuickEstimate = this.getQuickEstimate.bind(this);
    this.createShipping = this.createShipping.bind(this);
    this.applyPromoCode = this.applyPromoCode.bind(this);
    this.order = new OrderModel();
  }

  /**
   * New Order
   * @param req
   * @param res
   */
  createOrder(req, res) {
    let response = new Response(req, res);

    this.order.createOrder(req.user.id, req.body, (error, result) => {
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

  getAllOrder(req, res) {
    let response = new Response(req, res);
    this.order.getAllOrder(req.user.id, (error, result) => {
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

  updatePayment(req, res) {
    let response = new Response(req, res);

    this.order.updatePayment(req.body, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .data(error.data)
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

  getOrder(req, res) {
    let response = new Response(req, res);
    this.order.getOrder(req.user.id, req.params.order_id, (error, result) => {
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

  getAllOrdersAdmin(req, res) {
    let response = new Response(req, res);
    this.order.getAllOrdersAdmin((error, result) => {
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

  getOrderAdmin(req, res) {
    let response = new Response(req, res);
    this.order.getOrderAdmin(req.params.order_id, (error, result) => {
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

  getQuickEstimate(req, res) {
    let response = new Response(req, res);

    this.order.getQuickEstimate(req.body, (error, result) => {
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

  createShipping(req, res) {
    let response = new Response(req, res);

    this.order.createShipping(req.body, (error, result) => {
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

  applyPromoCode(req, res) {
    let response = new Response(req, res);

    this.order.applyPromoCode(req.user.id, req.body, (error, result) => {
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

module.exports = OrderController;
