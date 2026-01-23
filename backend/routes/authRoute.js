import express from 'express';
import { signUp ,signIn, google, refreshToken } from '../controllers/authController.js';
import { validateSignUp } from '../utils/validator.js';
import { authLimiter } from '../utils/rateLimiter.js';

const router = express.Router()

router.use(authLimiter);
router.post('/signup',validateSignUp,signUp)
router.post('/signin',signIn)
router.post('/google',google)
router.post('/refreshToken',refreshToken)




export default router