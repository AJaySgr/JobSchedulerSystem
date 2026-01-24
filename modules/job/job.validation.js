import Joi from 'joi'
import {
    SCHEDULE_TYPE,
    PRIORITY,
    RETRY_STRATEGY
} from './job.constants.js';

export const createJobSchema = Joi.object({
    name: Joi.string().trim().min(3).max(100).required(),

    type: Joi.string().trim().required(),

    payload: Joi.object().default({}),

    schedule: Joi.object({
        type: Joi.string()
            .valid(...Object.values(SCHEDULE_TYPE))
            .required(),

        runAt: Joi.date()
            .when('type', {
                is: SCHEDULE_TYPE.ONE_TIME,
                then: Joi.required(),
                otherwise: Joi.forbidden()
            }),

        cron: Joi.string()
            .when('type', {
                is: SCHEDULE_TYPE.RECURRING,
                then: Joi.required(),
                otherwise: Joi.forbidden()
            }),

        timezone: Joi.string().default('UTC')
    }).required(),

    priority: Joi.string()
        .valid(...Object.values(PRIORITY))
        .default(PRIORITY.MEDIUM),

    retryPolicy: Joi.object({
        maxRetries: Joi.number().integer().min(0).max(10).default(3),

        strategy: Joi.string()
            .valid(...Object.values(RETRY_STRATEGY))
            .default(RETRY_STRATEGY.EXPONENTIAL),

        delayMs: Joi.number().integer().min(100).default(1000)
    }).default()
});

export const updateJobSchema = Joi.object({
    name: Joi.string().trim().min(3).max(100).optional(),

    payload: Joi.object().optional(),

    schedule: Joi.object({
        type: Joi.string()
            .valid(...Object.values(SCHEDULE_TYPE))
            .optional(),

        runAt: Joi.date()
            .when('type', {
                is: SCHEDULE_TYPE.ONE_TIME,
                then: Joi.required()
            }),

        cron: Joi.string()
            .when('type', {
                is: SCHEDULE_TYPE.RECURRING,
                then: Joi.required()
            }),

        timezone: Joi.string().optional()
    }).optional(),

    priority: Joi.string()
        .valid(...Object.values(PRIORITY))
        .optional(),

    isActive: Joi.boolean().optional()
})
    .min(1); // ⬅ prevents empty PATCH {}


export const validatejob = schema => (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true
    });

    if (error) {
        return res.status(400).json({
            message: 'Validation failed',
            errors: error.details.map(d => d.message)
        });
    }

    req.body = value;
    next();
};
