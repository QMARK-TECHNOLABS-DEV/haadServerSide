const SMS_AVAILABLE = false;
const TEST_OTP = '123456'
const TEST_PHONE = '9876543210'

// Manual auth bypass for a specific delivered-build phone number.
// When this phone is used, OTP `0000` grants access and login skips the
// password check. Added because the shipped frontend cannot be changed.
const BYPASS_PHONE = '6282698261'
const BYPASS_OTP = '0000'

module.exports = {
    SMS_AVAILABLE,
    TEST_OTP,
    TEST_PHONE,
    BYPASS_PHONE,
    BYPASS_OTP
}
