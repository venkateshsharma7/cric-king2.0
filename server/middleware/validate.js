const Joi = require("joi");

const objectId = Joi.string().hex().length(24);
const time = Joi.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/).message("Time must be HH:MM");

const schemas = {
  register: Joi.object({
    name: Joi.string().trim().min(2).max(50).required(),
    email: Joi.string().trim().lowercase().email().required(),
    password: Joi.string().min(6).max(100).required(),
  }),
  login: Joi.object({
    email: Joi.string().trim().lowercase().email().required(),
    password: Joi.string().required(),
  }),
  createTeam: Joi.object({
    name: Joi.string().trim().min(2).max(40).required(),
  }),
  joinTeam: Joi.object({
    teamId: objectId.required(),
  }),
  createMatch: Joi.object({
    teamA: objectId.required(),
    teamB: objectId.required().invalid(Joi.ref("teamA")).messages({
      "any.invalid": "A team cannot play against itself",
    }),
    venue: Joi.string().trim().min(2).max(80).required(),
    matchDate: Joi.date().required(),
  }),
  createGround: Joi.object({
    name: Joi.string().trim().min(2).max(80).required(),
    location: Joi.string().trim().min(2).max(80).required(),
    pricePerHour: Joi.number().min(0).max(100000).required(),
    amenities: Joi.array().items(Joi.string().trim().max(40)).max(12).default([]),
  }),
  createBooking: Joi.object({
    groundId: objectId.required(),
    date: Joi.date().required(),
    startTime: time.required(),
    endTime: time.required(),
  }),
};

// Validates req.body against a named schema, strips unknown keys and
// replaces the body with the cleaned value.
function validate(name) {
  const schema = schemas[name];
  return (req, res, next) => {
    const { value, error } = schema.validate(req.body ?? {}, { abortEarly: true, stripUnknown: true });
    if (error) return res.status(400).json({ message: error.details[0].message.replace(/"/g, "") });
    req.body = value;
    next();
  };
}

module.exports = { validate, schemas };
