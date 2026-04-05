const { ValidationError } = require('../utils/errors');

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'root',
        message: issue.message,
      }));

      return next(new ValidationError('Validation failed', details));
    }

    req[source] = result.data;
    return next();
  };
}

module.exports = validate;
