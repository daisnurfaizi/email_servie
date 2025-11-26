import Joi from "joi";

export const sendEmailSchema = Joi.object({
  to: Joi.alternatives()
    .try(
      Joi.string().email().required(),
      Joi.array().items(Joi.string().email()).min(1).required()
    )
    .required(),
  subject: Joi.string().min(1).max(500).required(),
  text: Joi.string().optional(),
  cc: Joi.alternatives()
    .try(Joi.string().email(), Joi.array().items(Joi.string().email()))
    .optional(),
  bcc: Joi.alternatives()
    .try(Joi.string().email(), Joi.array().items(Joi.string().email()))
    .optional(),
  replyTo: Joi.string().email().optional(),
  templateName: Joi.string().optional(),
  templateData: Joi.object().optional(),
  customHtml: Joi.string().optional(),
}).or("text", "templateName", "customHtml");

export const validateRequest = (schema: Joi.ObjectSchema) => {
  return (req: any, res: any, next: any) => {
    const { error } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors,
      });
    }

    next();
  };
};
