const SMS_AVAILABLE = false;
const TEST_OTP = '123456'
const TEST_PHONE = '9876543210'

// Manual auth bypass for a specific delivered-build phone number.
// When this phone is used, OTP `0000` grants access and login skips the
// password check. Added because the shipped frontend cannot be changed.
const BYPASS_PHONE = '6282698261'
const BYPASS_OTP = '0000'

// Extra numbers that also trigger the bypass and sign into the
// BYPASS_PHONE account. Verified against the delivered APK (v1.1.6): its
// phone field rejects BYPASS_PHONE (a 6-series number) client-side, before
// any API call, so the server can never see it. A 9-series alias the app
// accepts is provided instead; the client enters it and lands on the same
// account. No server change can make the real 6-series number usable in
// this build — that needs a new APK with a corrected validator.
const BYPASS_ALIAS_PHONES = ['9999999999']

module.exports = {
    SMS_AVAILABLE,
    TEST_OTP,
    TEST_PHONE,
    BYPASS_PHONE,
    BYPASS_OTP,
    BYPASS_ALIAS_PHONES
}
