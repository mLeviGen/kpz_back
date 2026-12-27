import { RequestHandler } from 'express';
import validator from 'validator';

import { CustomError } from 'utils/response/custom-error/CustomError';
import { ErrorValidation } from 'utils/response/custom-error/types';

type Rule = { required?: boolean; accepts: (value: unknown) => boolean; message: string };
type Schema = Record<string, Rule>;
const intMax = 2147483647;

function text(max?: number) {
  return (value: unknown) =>
    typeof value === 'string' && !value.includes('\0') && validator.isLength(value, { min: 1, max });
}

function integer(min: number, max = intMax) {
  return (value: unknown) => typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

export const supplierSchema: Schema = {
  name: { required: true, accepts: text(100), message: 'Enter a name of up to 100 characters' },
  phone: {
    accepts: (value) => typeof value === 'string' && text(32)(value) && value.replace(/\D/g, '').length >= 10,
    message: 'Enter a phone number containing at least 10 digits and at most 32 characters',
  },
  email: {
    accepts: (value) =>
      typeof value === 'string' &&
      text(128)(value) &&
      validator.isEmail(value) &&
      /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+[.][A-Za-z]{2,}$/.test(value),
    message: 'Enter a valid email address of up to 128 characters',
  },
  address: { accepts: text(), message: 'Enter an address' },
  rating: { accepts: integer(1, 5), message: 'Enter an integer from 1 to 5' },
};

export const rawMaterialSchema: Schema = {
  name: { required: true, accepts: text(100), message: 'Enter a name of up to 100 characters' },
  unit: { required: true, accepts: text(10), message: 'Enter a unit of up to 10 characters' },
  shelfLifeDays: { accepts: integer(1), message: 'Enter a positive whole number of days' },
  allergenFlag: { accepts: (value) => typeof value === 'boolean', message: 'Enter true or false' },
};

export const supplySchema: Schema = {
  supplierId: { required: true, accepts: integer(1), message: 'Select a supplier' },
  rawMaterialId: { required: true, accepts: integer(1), message: 'Select a raw material' },
  costNumeric: {
    required: true,
    accepts: (value) =>
      (typeof value === 'string' || typeof value === 'number') && /^\d{1,8}(\.\d{1,2})?$/.test(String(value)),
    message: 'Enter a nonnegative amount up to 99999999.99 with at most two decimal places',
  },
  leadTimeDays: { accepts: integer(0), message: 'Enter a nonnegative whole number of days' },
};

export function validateBody(schema: Schema, partial: boolean): RequestHandler {
  return (req, _res, next) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length === 0) {
      return next(new CustomError(400, 'Validation', 'Provide a JSON object with fields'));
    }

    const errors: ErrorValidation[] = [];
    const validated: Record<string, unknown> = {};
    for (const [field, rule] of Object.entries(schema)) {
      if (!Object.prototype.hasOwnProperty.call(body, field)) {
        if (!partial) {
          if (rule.required) errors.push({ [field]: rule.message });
          else validated[field] = field === 'allergenFlag' ? false : null;
        }
        continue;
      }

      const value = typeof body[field] === 'string' ? body[field].trim() : body[field];
      const nullable = !rule.required && field !== 'allergenFlag';
      if ((value === null && nullable) || rule.accepts(value)) {
        validated[field] = field === 'costNumeric' ? String(value) : value;
      } else {
        errors.push({ [field]: rule.message });
      }
    }

    for (const field of Object.keys(body)) {
      if (!Object.prototype.hasOwnProperty.call(schema, field)) errors.push({ [field]: 'Unknown field' });
    }
    if (errors.length) {
      return next(new CustomError(400, 'Validation', 'Check the submitted fields', null, null, errors));
    }
    req.body = validated;
    return next();
  };
}

export function parseCatalogId(value: string, bigint: boolean): string | number {
  const max = bigint ? '9223372036854775807' : String(intMax);
  if (!/^[1-9]\d*$/.test(value) || value.length > max.length || (value.length === max.length && value > max)) {
    throw new CustomError(400, 'Validation', 'Invalid record ID');
  }
  return bigint ? value : Number(value);
}
