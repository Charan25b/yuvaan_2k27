import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { redis } from "../../lib/redis.js";
import { visitorEmailKey, visitorKey } from "../../lib/visitor.js";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

function createRedisRateLimitStore(prefix: string) {
  return new RedisStore({
    prefix,
    sendCommand: (...args: string[]) => redis.sendCommand(args),
  });
}

const rateLimitResponse = {
  success: false,
  error: {
    code: "RATE_LIMITED",
    message: "Too many requests. Please try again later.",
  },
};

export const resendVerificationRateLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  store: createRedisRateLimitStore("yuvaan:rl:resend-verification:"),
  keyGenerator: visitorEmailKey,
  message: rateLimitResponse,
});

export const loginRateLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  store: createRedisRateLimitStore("yuvaan:rl:login:"),
  keyGenerator: visitorEmailKey,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many login attempts. Please try again later.",
    },
  },
});

export const forgotPasswordRateLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  store: createRedisRateLimitStore("yuvaan:rl:forgot-password:"),
  keyGenerator: visitorEmailKey,
  message: {
    success: false,
    error: {
      code: "TOO_MANY_REQUESTS",
      message: "Too many password reset requests. Please try again later.",
    },
  },
});

export const resetPasswordRateLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  store: createRedisRateLimitStore("yuvaan:rl:reset-password:"),
  keyGenerator: visitorKey,
  message: {
    success: false,
    error: {
      code: "TOO_MANY_REQUESTS",
      message: "Too many password reset attempts. Please try again later.",
    },
  },
});

export const registerRateLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  store: createRedisRateLimitStore("yuvaan:rl:register:"),
  keyGenerator: visitorEmailKey,
  message: rateLimitResponse,
});

export const accountNetworkRateLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 300,
  standardHeaders: false,
  legacyHeaders: false,
  store: createRedisRateLimitStore("yuvaan:rl:account-network:"),
  keyGenerator: visitorKey,
  message: rateLimitResponse,
});
