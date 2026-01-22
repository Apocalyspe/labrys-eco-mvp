const jwt = require('jsonwebtoken');
const ethUtil = require('ethereumjs-util');
const config = require('../config');
const UserModel = require('../models/user.model');
const { successResponse, errorResponse, validationErrorResponse } = require('../utils/response');
const logger = require('../utils/logger');
const userService = require('../services/user/auth.service');
const authValidator = require('../middleware/validators/authValidator.middleware')

const LOGIN_MESSAGE = 'Login Quant Fund';

const verifyWalletAddress = async (publicAddress, signature, message = LOGIN_MESSAGE) => {
  try {
    const msgBuffer = Buffer.from(message, 'utf8');
    const msgHash = ethUtil.hashPersonalMessage(msgBuffer);
    const signatureBuffer = ethUtil.toBuffer(signature);
    const signatureParams = ethUtil.fromRpcSig(signatureBuffer);
    const publicKey = ethUtil.ecrecover(
      msgHash,
      signatureParams.v,
      signatureParams.r,
      signatureParams.s
    );
    const addressBuffer = ethUtil.publicToAddress(publicKey);
    const address = ethUtil.bufferToHex(addressBuffer);
    return address.toLowerCase() === publicAddress.toLowerCase();
  } catch (error) {
    logger.error('Wallet verification error:', error);
    return false;
  }
};

exports.loginWithSignature = async (req, res, next) => {
  const { address, signature, referral_address } = req.body;

  const isValidInput = await authValidator.isValidInput(req);
  const isValidWalletAddress = await authValidator.isValidWalletAddress(address, signature);
  const createUserSession = await userService.createUserSession(address);


  if (!isValidWalletAddress) {
    const { response, statusCode } = errorResponse('Wallet signature verification failed', 401);
    return res.status(statusCode).json(response);
  } else if(!isValidInput){
    errorResponse('Invalid Parameters', 400);
    return res.status(statusCode).json(response);
  } else if(!createUserSession) {
    const { response, statusCode } = validationErrorResponse('Invalid referral code');
    return res.status(statusCode).json(response);
  }
  
  return successResponse({
    id: user.id,
    address: user.address,
    referral_code: user.referral_code,
    authToken: token,
    is_admin: user.is_admin,
  }, 'Login successful');
  
};

exports.me = async (req, res, next) => {
  try {
    const { response, statusCode } = successResponse({
      id: req.user_id,
      address: req.address,
    });
    return res.status(statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

exports.refresh = async (_req, res) => {
  // Token refreshal required.
  const user = _req.user_id;
  // Implementing service function for token increment
  const tokenUpdate = await incrementTokenVersion(user);

  if(!tokenUpdate) {
    const { response, statusCode } = errorResponse('Not implemented', 501);
    return res.status(statusCode).json(response);
  }
  
};

exports.logout = async (_req, res) => {
  // Token invalidation required here by version update or Database delete from database
  if(!invalidateAllTokens(_req.user_id)){
    const { response, statusCode } = successResponse(null, 'Logout successful');
  return res.status(statusCode).json(response);
  }
  
};
