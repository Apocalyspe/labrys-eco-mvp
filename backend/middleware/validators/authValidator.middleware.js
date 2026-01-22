const { body, check } = require('express-validator');
const { successResponse, errorResponse, validationErrorResponse } = require('../utils/response');

// example of middleware validators 

async function isValidInput(req) {
  const { address, signature, referral_address } = req.body;
    
    // Should be moved to entity/model based validation
    if (!address || !signature) {
      const { response, statusCode } = validationErrorResponse('Address and signature are required');
      return res.status(statusCode).json(response);
    }

    // Check if address is blocked
    if (config.blockedAddresses.includes(address.toLowerCase())) {
      const { response, statusCode } = errorResponse('This address is blocked', 403);
      return res.status(statusCode).json(response);
    }

    return true;
}

async function isValidWalletAddress(publicAddress, signature, message = LOGIN_MESSAGE){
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

}

module.exports = isValidInput;
module.exports = isValidWalletAddress;