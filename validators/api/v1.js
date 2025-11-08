const Joi = require("@hapi/joi");
const JoiValidate = require("../../helpers/joiValidate");

const JoiErrorsMap = {
  "any.required": "Field is required.",
  "any.empty": "Value should not be empty.",
  "string.email": "Value should be valid email.",
  "date.base": "Value should be yyyy-mm-dd format.",
  "boolean.base": "Value should be true or false.",
  "number.base": "Value should be number.",
  "string.min": "Value should have at least {{limit}} characters.",
  "string.max": "Value should have at most {{limit}} characters.",
};

class Validators {
  /**
   * Request Validators
   */
  constructor() {
    /* Start: Auth validations */
    this.login = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            email: Joi.string()
              .email()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            password: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.activateAccount = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            email: Joi.string()
              .email()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            activation_code: Joi.string()
              .max(20)
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type].replace(
                    "{{limit}}",
                    err.context.limit
                  );
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.activateResend = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            email: Joi.string()
              .email()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.register = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            first_name: Joi.string()
              .max(20)
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type].replace(
                    "{{limit}}",
                    err.context.limit
                  );
                });
                return errors;
              }),
            email: Joi.string()
              .email()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            password: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.changePassword = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            current_password: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            password: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.forgotPassword = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            email: Joi.string()
              .email()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.updateUser = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            first_name: Joi.string()
              .max(20)
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type].replace(
                    "{{limit}}",
                    err.context.limit
                  );
                });
                return errors;
              }),
            email: Joi.string()
              .email()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            role: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.addTask = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            description: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            date: Joi.date()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.listTask = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            is_month: Joi.boolean()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            month: Joi.string()
              .when("is_month", {
                is: true,
                then: Joi.string().required(),
                otherwise: Joi.optional(),
              })
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            date: Joi.date()
              .when("is_month", {
                is: false,
                then: Joi.date().required(),
                otherwise: Joi.optional(),
              })
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.addLabel = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            is_month: Joi.boolean()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            month: Joi.string()
              .when("is_month", {
                is: true,
                then: Joi.string().required(),
                otherwise: Joi.optional(),
              })
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            date: Joi.date()
              .when("is_month", {
                is: false,
                then: Joi.date().required(),
                otherwise: Joi.optional(),
              })
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.doneTask = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            is_completed: Joi.boolean()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.search = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            search: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.banner = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            title: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            description: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.bannerupdate = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            title: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            description: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.whyyouneedupdate = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            title: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            description: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.aboutusupdate = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            title: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            description: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.shippingmethod = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            name: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            delivery_time: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            fee: Joi.number()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.promocode = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            promo_code: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            type: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            percentage: Joi.string()
              .when("type", {
                is: "percentage",
                then: Joi.string().required(),
                otherwise: Joi.optional(),
              })
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            discount_amount: Joi.string()
              .when("type", {
                is: "discount",
                then: Joi.string().required(),
                otherwise: Joi.optional(),
              })
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            minimum_cart_amount: Joi.number()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            maximum_discount_amount: Joi.number()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.testimonial = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            name: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            description: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.client = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            name: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            client_logo: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.clientupdate = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            name: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.blog = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            title: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            slug: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            category_id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            author: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            image: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            description: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.blogupdate = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            title: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            slug: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            category_id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            author: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            description: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.blogcategory = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            name: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            slug: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.blogcategoryupdate = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            name: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            slug: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.review = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            template_id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            description: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            rating: Joi.number()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.template = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            name: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            short_description: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            details: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            category_id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            production_time: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            // pages: Joi.string().required().error(errors => {
            //     errors.forEach(err => {
            //         err.message = JoiErrorsMap[err.type]
            //     });
            //     return errors
            // }),
            // type: Joi.string().required().error(errors => {
            //     errors.forEach(err => {
            //         err.message = JoiErrorsMap[err.type]
            //     });
            //     return errors
            // }),
            // price: Joi.array().required().error(errors => {
            //     errors.forEach(err => {
            //         err.message = JoiErrorsMap[err.type]
            //     });
            //     return errors
            // }),
          })
          .unknown(),
      },
    });

    this.templateupdate = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            name: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            short_description: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            details: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            category_id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            production_time: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            // pages: Joi.array().required().error(errors => {
            //     errors.forEach(err => {
            //         err.message = JoiErrorsMap[err.type]
            //     });
            //     return errors
            // }),
            // size: Joi.array().required().error(errors => {
            //     errors.forEach(err => {
            //         err.message = JoiErrorsMap[err.type]
            //     });
            //     return errors
            // }),
            // price: Joi.array().required().error(errors => {
            //     errors.forEach(err => {
            //         err.message = JoiErrorsMap[err.type]
            //     });
            //     return errors
            // }),
            id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.category = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            name: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            slug: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            // icon_image: Joi.string().required().error(errors => {
            //     errors.forEach(err => {
            //         err.message = JoiErrorsMap[err.type]
            //     });
            //     return errors
            // }),
          })
          .unknown(),
      },
    });

    this.categoryupdate = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            name: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            slug: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.faq = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            question: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            answer: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.faqupdate = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            question: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            answer: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.role = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            name: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.roleupdate = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            name: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.enquiry = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            first_name: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            mobile: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.projectfile = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            projectfolder_id: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
          })
          .unknown(),
      },
    });

    this.shareDesign = new JoiValidate({
      body: {
        schema: Joi.object()
          .keys({
            title: Joi.string()
              .required()
              .error((errors) => {
                errors.forEach((err) => {
                  err.message = JoiErrorsMap[err.type];
                });
                return errors;
              }),
            isPublic: Joi.boolean().error((errors) => {
              errors.forEach((err) => {
                err.message = JoiErrorsMap[err.type];
              });
              return errors;
            }),
            isDownloadable: Joi.boolean().error((errors) => {
              errors.forEach((err) => {
                err.message = JoiErrorsMap[err.type];
              });
              return errors;
            }),
            description: Joi.string().error((errors) => {
              errors.forEach((err) => {
                err.message = JoiErrorsMap[err.type];
              });
              return errors;
            }),
            uploadedBy: Joi.string().error((errors) => {
              errors.forEach((err) => {
                err.message = JoiErrorsMap[err.type];
              });
              return errors;
            }),
          })
          .unknown(),
      },
    });
  }
}

module.exports = Validators;
