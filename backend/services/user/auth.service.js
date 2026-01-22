const { body, check } = require('express-validator');

// Example of service layer introduction for isolating data acess and business logic

async function createUserSession (address) {
  let users = await UserModel.getUsersDetailsAddress({ address });
  
  if (users.length === 0) {
    let referralId = null;
    if (referral_address) {
      const refUsers = await UserModel.getUserDetailsByAddress(referral_address);
      if (refUsers.length === 0) {
        return false;
      }
      referralId = refUsers[0].id;
    }
    
    const referralCode = 'REF' + Math.random().toString(36).substr(2, 5).toUpperCase();
    const saved = await UserModel.saveUserAddressDetails({ 
      address, 
      referral_id: referralId, 
      referral_code: referralCode 
    });
    users = [{ id: saved.insertId, address, referral_code: referralCode, is_admin: 0 }];
  }

  const user = users[0];
  const token = jwt.sign(
    { id: user.id, address: user.address },
    config.JWT_SECRET_KEY,
    { expiresIn: config.SESSION_EXPIRES_IN }
  );
 
  const {response, statusCode} = successResponse({
    id: user.id,
    address: user.address,
    referral_code: user.referral_code,
    authToken: token,
    is_admin: user.is_admin,
  }, 'Login successful');

  return true;
}