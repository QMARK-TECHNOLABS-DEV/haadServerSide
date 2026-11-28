const { default: axios } = require("axios");
const OtpModel = require("../models/Otp");
const { User } = require("../models/User");
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken");
const { generateAccessToken, generateRefreshToken } = require("../middlewares/tokenMiddlewares");
const { Party } = require("../models/Party");
const { Company } = require("../models/Company");
const { isValidObjectId } = require("mongoose");
const sendResponse = require("../utils/response")

const { SMS_AVAILABLE, TEST_OTP, TEST_PHONE, BYPASS_PHONE, BYPASS_OTP } = require('../config/control');

const authCtrl = {}
// Signup with Phone number and OTP => set password => direct login
// Login with Phone number and password

const validIndianPhoneNumber = (phoneNumber) => {
    const indianPhoneNumberPattern = /^[6-9]\d{9}$/;

    return indianPhoneNumberPattern.test(phoneNumber);
}

// Reduce any phone input to its last 10 digits so a country-code prefix
// from the frontend dropdown (e.g. +91..., 91..., 0...) still matches the
// bypass number. Used ONLY to recognise the bypass phone, not to rewrite
// phone numbers on the normal auth path.
const normalizePhone = (phoneNumber) => {
    if (!phoneNumber) return '';
    const digits = String(phoneNumber).replace(/\D/g, '');
    return digits.length > 10 ? digits.slice(-10) : digits;
}

const isBypassPhone = (phoneNumber) => normalizePhone(phoneNumber) === BYPASS_PHONE;

const generateOTP = () => {
    const digits = '0123456789';
    let OTP = '';
    for (let i = 0; i < 6; i++) {
        OTP += digits[Math.floor(Math.random() * 10)];
    }
    return OTP;
}

const sendOTPViaSMS = async (phone, OTP) => {
    try {
        const options = {
            method: 'get',
            url: process.env.FAST2SMS_API_URL,
            params: {
                authorization: process.env.FAST2SMS_API_KEY,
                variables_values: OTP,
                route: 'otp',
                numbers: phone,
            },
            headers: {
                'Cache-Control': 'no-cache',
            },
        };

        await axios(options);
    } catch (error) {
        console.error('Error sending OTP via SMS:', error);
        throw error;
    }
};


// Signup with Phone number and OTP => set password => direct login
authCtrl.sendOtpToSignUp = async (req, res) => {
    try {
        const { phone } = req.body;

        if (!phone?.trim()) {
            return sendResponse(res, 200, false, "Please provide phone number", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Please provide phone number."
            })
        }

        // Manual bypass: skip validation/SMS for the fixed phone so the OTP
        // screen is reachable; verify-otp accepts 0000 for it.
        if (isBypassPhone(phone)) {
            return sendResponse(res, 200, true, "success", null, null)
        }

        if (phone && !validIndianPhoneNumber(phone)) {
            return sendResponse(res, 200, false, "Invalid phone number", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid phone number."
            })
        }

        const user = await User.findOne({ phone }).lean();
        if (user) {
            return sendResponse(res, 200, false, "User already exists", null, {
                "statusCode": 409,
                "code": "USER_ALREADY_EXISTS",
                "details": "A user with the provided details already exists."
            })
        }

        // Create OTP, store OTP in db and Send OTP to mail 
        let otpExisting;
        const otpObj = {};

        // adding creds to otpObj and checks for existing OTP;
        if (phone) {
            otpObj.phone = phone;
            otpExisting = await OtpModel.findOne({ phone })
        }

        // deleting existing OTP;
        if (otpExisting?._id) {
            await OtpModel.findByIdAndDelete(otpExisting?._id);
        }

        const OTP = SMS_AVAILABLE ? generateOTP() : TEST_OTP;

        if (OTP) {
            otpObj.otp = OTP;
        }

        const otpDoc = await OtpModel.create(otpObj)

        if (!otpDoc) {
            return sendResponse(res, 200, false, "Unable to generate OTP", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        // sent otp to phone via fast2sms API
        if (SMS_AVAILABLE) {
            try {
                await sendOTPViaSMS(phone, OTP);
            } catch (error) {
                console.error('Error sending OTP:', error);
                return sendResponse(res, 200, false, "Unable to send OTP", null, {
                    "statusCode": 500,
                    "code": "INTERNAL_SERVER_ERROR",
                    "details": "An unexpected error occurred. Please try again later."
                })
            }
        }

        sendResponse(res, 200, true, "success", null, null)

    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

authCtrl.verifyOtpToSignUp = async (req, res) => {
    try {
        const { phone, name, profession } = req.body;
        let { otp } = req.body;

        // Manual bypass: fixed phone + OTP 0000 always passes the OTP screen,
        // regardless of any country-code prefix added by the frontend dropdown.
        // Returns tokens as well as userId, so the app is fully logged in whether
        // it expects auth from OTP verification or from a separate /login call.
        if (isBypassPhone(phone) && otp?.trim() === BYPASS_OTP) {
            const rawPhone = phone.trim();
            let bypassUser = await User.findOne({ phone: rawPhone }).lean();
            if (!bypassUser) {
                const created = await User.create({
                    phone: rawPhone,
                    name: name?.trim() || 'Unknown',
                    profession,
                    role: 'party'
                });
                bypassUser = created.toObject();
            }

            const accessToken = generateAccessToken({ userId: bypassUser._id, role: bypassUser?.role })
            const refreshToken = generateRefreshToken({ userId: bypassUser._id, role: bypassUser?.role })
            const { password, ...userInfo } = bypassUser;

            return sendResponse(res, 200, true, "success", {
                userId: bypassUser?._id,
                userInfo,
                accessToken,
                refreshToken
            }, null);
        }

        if (!SMS_AVAILABLE) {
            otp = TEST_OTP;
        }

        if (process.env.NODE_ENV === 'development' && otp === TEST_OTP && phone === TEST_PHONE) {
            return sendResponse(res, 200, true, "success", { userId: 'TestUserID' }, null)
        }

        // verify OTP 

        let validOtp;
        if (phone && otp) {
            validOtp = await OtpModel.findOne({ phone: phone.trim(), otp: otp.trim() })
        }

        if (!validOtp) {
            return sendResponse(res, 200, false, "Invalid Otp number", null, {
                "statusCode": 403,
                "code": "BAD_REQUEST",
                "details": "Invalid Otp number."
            })
        }

        const existingUser = await User.findOne({ phone }).lean();
        if (existingUser) {
            return sendResponse(res, 200, false, "User already exists", null, {
                "statusCode": 409,
                "code": "BAD_REQUEST",
                "details": "User already exists."
            })
        }

        // when otp is valid and phone number is new then create a user

        const user = await User.create({ phone, name, profession, role: 'party' })

        if (!user) {
            return sendResponse(res, 200, false, "Unable to create user", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        const existingParty = await Party.findOne({ phone: phone }).lean();

        if (existingParty) {
            await Party.findByIdAndUpdate(existingParty?._id, {
                $set: { hasJoined: true }
            })
        }
        else {
            const createPartyObj = { phone, type: 'staff', hasJoined: true }

            if (name?.trim()) {
                createPartyObj.name = name;
            } else {
                createPartyObj.name = 'Unknown';
            }

            await Party.create(createPartyObj)
        }


        sendResponse(res, 200, true, "success", { userId: user?._id }, null)
    } catch (error) {
        console.error(error)

        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


authCtrl.setPassword = async (req, res) => {
    try {
        const { userId, password } = req.body;

        if (!isValidObjectId(userId)) {
            return sendResponse(res, 200, false, "Invalid Id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid Id."
            })
        }

        const existingUser = await User.findById(userId);
        if (!existingUser) {
            return sendResponse(res, 200, false, "User not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "User not found."
            })
        }

        if (!password?.trim()) {
            return sendResponse(res, 200, false, "Insufficient Data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Insufficient Data."
            })
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const updatedUser = await User.findByIdAndUpdate(userId, {
            $set: { password: hashedPassword }
        }, { new: true })

        if (!updatedUser) {
            return sendResponse(res, 200, false, "Failed to set password", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        sendResponse(res, 200, true, "success", null, null)

    } catch (error) {
        console.error(error)

        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


// authentication

// Check if role is added to user before login (or during signup)
authCtrl.login = async (req, res) => {
    try {
        const { phone } = req.body;
        console.log({ reqbody: req.body })

        // Manual bypass: fixed phone logs in without a password/OTP check,
        // regardless of any country-code prefix added by the frontend dropdown.
        if (isBypassPhone(phone)) {
            const rawPhone = phone.trim();
            let bypassUser = await User.findOne({ phone: rawPhone }).lean();
            if (!bypassUser) {
                const created = await User.create({
                    phone: rawPhone,
                    name: 'Unknown',
                    role: 'party'
                });
                bypassUser = created.toObject();
            }

            const accessToken = generateAccessToken({ userId: bypassUser._id, role: bypassUser?.role })
            const refreshToken = generateRefreshToken({ userId: bypassUser._id, role: bypassUser?.role })

            const { password, ...userInfo } = bypassUser;

            return sendResponse(res, 200, true, "success", { userInfo, accessToken, refreshToken }, null)
        }

        if (!validIndianPhoneNumber(phone)) {
            return sendResponse(res, 200, false, "Invalid credentials", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid credentials."
            })
        }

        if (!req.body.password?.trim()) {
            return sendResponse(res, 200, false, "Invalid credentials", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid credentials."
            })
        }

        const user = await User.findOne({ phone }).lean();
        if (!user) {
            return sendResponse(res, 200, false, "User not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "User not found."
            })
        }

        if (user.isBlocked) {
            return sendResponse(res, 200, false, "Blocked User", null, {
                "statusCode": 409,
                "code": "CONFLICT",
                "details": "Blocked User."
            })
        }

        if (!user.password) {
            return sendResponse(res, 200, false, "Invalid Credentials", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid credentials."
            })
        }

        const isValidPassword = await bcrypt.compare(req.body.password, user.password);

        if (!isValidPassword) {
            return sendResponse(res, 200, false, "Invalid credentials", null, {
                "statusCode": 401,
                "code": "UNAUTHORIZED",
                "details": "Invalid credentials."
            });
        }

        const accessToken = generateAccessToken({ userId: user._id, role: user?.role })

        const refreshToken = generateRefreshToken({ userId: user._id, role: user?.role })

        const { password, ...userInfo } = user;

        return sendResponse(res, 200, true, "success", { userInfo, accessToken, refreshToken }, null)

    } catch (error) {
        console.error(error)

        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


authCtrl.regenerateTokens = async (req, res) => {
    try {
        const refreshToken = req.body.refreshToken;

        if (typeof refreshToken !== 'string') {
            return sendResponse(res, 200, false, "invalid refresh token", null, {
                "statusCode": 401,
                "code": "BAD_REQUEST",
                "details": "invalid refresh token."
            })
        }

        jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
            if (err) {
                return sendResponse(res, 200, false, "invalid refresh token", null, {
                    "statusCode": 401,
                    "code": "BAD_REQUEST",
                    "details": "invalid refresh token."
                })
            }

            const accessToken = generateAccessToken({ userId: user.userId, role: user.role });

            const refreshToken = generateRefreshToken({ userId: user.userId, role: user.role })

            sendResponse(res, 200, true, "success", { accessToken, refreshToken }, null)
        })

    } catch (error) {
        console.log(error)

        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


//Terminate session by deleting tokens in frontend;
authCtrl.logout = async (req, res) => {
    try {

        return sendResponse(res, 200, true, "success", { userInfo: null, accessToken: null, refreshToken: null }, null)
    } catch (error) {
        console.error(error)

        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


authCtrl.createSuperAdmin = async (req, res) => {
    try {
        const { phone, name, companyName } = req.body;

        const existingUser = await User.findOne({ phone });
        if (existingUser) {
            return sendResponse(res, 200, false, "User with the phone number already exists", null, {
                "statusCode": 409,
                "code": "CONFLICT",
                "details": "User with the phone number already exists."
            })
        }


        const user = await User.create({ phone, name, role: 'super' })

        if (!user) {
            return sendResponse(res, 200, false, "Unable to create user", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })

        }

        // create a party doc for the user with the type 'staff';

        await Party.create({
            name, phone, type: 'staff'
        })

        const company = await Company.create({
            user: user?._id,
            name: companyName,
            phone: phone,
        })

        if (company) {
            user.company = company?._id
            await user.save()
        }

        sendResponse(res, 200, true, "success", { userId: user?._id }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

module.exports = { authCtrl }