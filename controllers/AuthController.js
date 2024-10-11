const { default: axios } = require("axios");
const OtpModel = require("../models/Otp");
const { User } = require("../models/User");
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken");
const { generateAccessToken, generateRefreshToken } = require("../middlewares/tokenMiddlewares");
const { Party } = require("../models/Party");
const { Company } = require("../models/Company");
const { isValidObjectId } = require("mongoose");

const authCtrl = {}
// Signup with Phone number and OTP => set password => direct login
// Login with Phone number and password

const validIndianPhoneNumber = (phoneNumber) => {
    const indianPhoneNumberPattern = /^[6-9]\d{9}$/;

    return indianPhoneNumberPattern.test(phoneNumber);
}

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
            return res.status(400).json({ msg: 'Please provide phone number' });
        }

        if (phone && !validIndianPhoneNumber(phone)) {
            return res.status(400).json({ msg: 'Invalid phone number' });
        }

        const user = await User.findOne({ phone }).lean();
        if (user) return res.status(409).json({ msg: "User already exists" })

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

        const OTP = generateOTP();

        if (OTP) {
            otpObj.otp = OTP;
        }

        const otpDoc = await OtpModel.create(otpObj)

        if (!otpDoc) {
            return res.status(500).json({ msg: "Unable to generate OTP" })
        }

        // sent otp to phone via fast2sms API
        try {
            await sendOTPViaSMS(phone, OTP);
        } catch (error) {
            console.error('Error sending OTP:', error);
            return res.status(500).json({ msg: "Unable to send OTP" })
        }

        res.status(200).json({ msg: 'Otp Sent successfully' })

    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


authCtrl.verifyOtpToSignUp = async (req, res) => {
    try {
        const { otp, phone, name, profession } = req.body;

        // verify OTP 

        let validOtp;
        if (phone && otp) {
            validOtp = await OtpModel.findOne({ phone: phone.trim(), otp: otp.trim() })
        }

        if (!validOtp) {
            return res.status(403).json({ msg: 'Invalid Otp number' })
        }

        const existingUser = await User.findOne({ phone }).lean();
        if (existingUser) return res.status(409).json({ msg: "User already exists" })

        // when otp is valid and phone number is new then create a user

        const user = await User.create({ phone, name, profession, role: 'party' })

        if (!user) {
            return res.status(500).json({ msg: 'Unable to create user' })
        }

        const existingParty = await Party.findOne({ phone: phone }).lean();

        if (existingParty) {
            await Party.findByIdAndUpdate(existingParty?._id, {
                $set: { hasJoined: true }
            })
        }
        else{
            await Party.create({
                name, phone, type: 'staff', hasJoined: true
            })
        }


        res.status(200).json({ msg: 'success', userId: user?._id })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


authCtrl.setPassword = async (req, res) => {
    try {
        const { userId, password } = req.body;

        if (!isValidObjectId(userId)) {
            return res.status(400).json({ msg: 'Invalid Id' })
        }

        const existingUser = await User.findById(userId);
        if (!existingUser) {
            return res.status(404).json({ msg: "User not found" })
        }

        if (!password?.trim()) {
            return res.status(400).json({ msg: "Invalid data" })
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const updatedUser = await User.findByIdAndUpdate(userId, {
            $set: { password: hashedPassword }
        }, { new: true })

        if (!updatedUser) {
            return res.status(404).json({ msg: 'Failed to set password' })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


// authentication

// Check if role is added to user before login (or during signup)
authCtrl.login = async (req, res) => {
    try {
        const { phone } = req.body;

        if (!validIndianPhoneNumber(phone)) {
            return res.status(400).json({ msg: 'Invalid credentials' })
        }

        if (!req.body.password?.trim()) {
            return res.status(400).json({ msg: "Invalid credentials" })
        }

        const user = await User.findOne({ phone }).lean();
        if (!user) return res.status(400).json({ msg: "Invalid credentials" })

        if (user.isBlocked) {
            return res.status(409).json({ msg: "Blocked User" })
        }

        const isValidPassword = await bcrypt.compare(req.body.password, user.password);
        if (!isValidPassword) return res.status(401).json({ msg: "Invalid credentials" });

        const accessToken = generateAccessToken({ userId: user._id, role: user?.role })

        const refreshToken = generateRefreshToken({ userId: user._id, role: user?.role })

        const { password, ...userInfo } = user;

        res.status(200).json({ userInfo, accessToken, refreshToken })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


authCtrl.regenerateTokens = async (req, res) => {
    try {
        const refreshToken = req.body.refreshToken;

        if (typeof refreshToken !== 'string') return res.status(401).json({ msg: "No refresh token" })

        jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
            if (err) return res.status(401).json({ msg: "invalid refresh token" })

            const accessToken = generateAccessToken({ userId: user._id, role: user.role });

            const refreshToken = generateRefreshToken({ userId: user._id, role: user.role })

            res.status(200).json({ accessToken, refreshToken });
        })

    } catch (error) {
        console.log(error)
        res.status(401).json({ msg: "invalid refresh token" })
    }
}


//Terminate session by deleting tokens in frontend;
authCtrl.logout = async (req, res) => {
    try {
        res.status(200).json({ msg: "logged out", userInfo: null, accessToken: null, refreshToken: null })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


authCtrl.createSuperAdmin = async (req, res) => {
    try {
        const { phone, name, companyName } = req.body;

        const existingUser = await User.findOne({ phone });
        if (existingUser) return res.status(409).json({
            msg: "User with the phone number already exists"
        })

        const user = await User.create({ phone, name, role: 'super' })

        if (!user) {
            return res.status(500).json({ msg: 'Unable to create user' })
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

        res.status(200).json({ msg: 'success', userId: user?._id })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

module.exports = { authCtrl }