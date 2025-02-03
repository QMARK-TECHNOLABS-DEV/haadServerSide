const { isValidObjectId } = require("mongoose");
const { User } = require("../models/User");
const { firebaseController } = require("../controllers/FirebaseController")
const bcrypt = require("bcrypt");
const { Feedback } = require("../models/Feedback");
const { Company } = require("../models/Company");
const { BankAccount } = require("../models/BankAccount");
const { Party } = require("../models/Party");
const sendResponse = require("../utils/response")


const userCtrl = {}

userCtrl.getProfile = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const user = await User.findById(id);

        if (!user) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        const profile = {
            name: user?.name,
            profession: user?.profession,
            phone: user?.phone,
            image: user?.image,
            role: user?.role,
        }

        return sendResponse(res, 200, true, "success", { result: profile }, null)
    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

/* After verification add these fields => 
    name, profession (Business Owner , Employee) 
*/

userCtrl.editProfile = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const { name, profession } = req.body;

        const user = await User.findById(id)
        if (!user) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        const userUpdater = {};

        if (name?.trim()) { userUpdater.name = name }
        if (profession?.trim()) { userUpdater.profession = profession }

        if (req.file) {
            try {
                if (user?.image?.name) {
                    await firebaseController.deleteFileFromFirebase(user.image.name);
                }

                const { publicUrl, fileName } = await firebaseController.uploadFileToFirebase(req.file, process.env.USER_FOLDER_PATH);

                userUpdater.image = {
                    name: fileName,
                    location: publicUrl
                }

            } catch (error) {
                console.log(error)
            }
        }

        const updatedUser = await User.findByIdAndUpdate(id, {
            $set: userUpdater
        }, { new: true });

        if (!updatedUser) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", null, null)

    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


userCtrl.changePassword = async (req, res) => {
    try {
        const { userId, currentPassword, newPassword } = req.body;

        const existingUser = await User.findbyId(userId);
        if (!existingUser) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        if (!currentPassword?.trim() && !newPassword?.trim()) {
            return sendResponse(res, 200, false, "Invalid data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        const isValidPassword = await bcrypt.compare(currentPassword, existingUser.password);
        if (!isValidPassword) {
            return sendResponse(res, 200, false, "Invalid data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Incorrect password."
            })
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        const updatedUser = await User.findByIdAndUpdate(userId, {
            $set: { password: hashedPassword }
        }, { new: true })

        if (!updatedUser) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", null, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


userCtrl.postFeedback = async (req, res) => {
    try {
        const { content } = req.body;

        const createObj = {}

        if (content?.trim()) { createObj.content = content }

        if (req.file) {
            try {

                const { publicUrl, fileName } = await firebaseController.uploadFileToFirebase(req.file, process.env.FEEDBACK_FOLDER_PATH);

                createObj.media = {
                    name: fileName,
                    location: publicUrl
                }

            } catch (error) {
                console.log(error)
            }

        }

        const feedback = await Feedback.create(createObj)

        if (!feedback) {
            return sendResponse(res, 200, false, "Unable to post", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", null, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

userCtrl.createCompany = async (req, res) => {
    try {
        const { user, name, city, address, phone,
            gstNum, panNum } = req.body;

        if (!isValidObjectId(user)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const existingUser = await User.findOne({ _id: user, role: 'super' });

        if (!existingUser) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        // return if company already exists for the user (super admin)
        if (existingUser?.company && isValidObjectId(existingUser?.company)) {
            const existingCompany = await Company.findById(existingUser?.company);

            if (existingCompany) {
                return sendResponse(res, 200, false, "Company already exists", null, {
                    "statusCode": 409,
                    "code": "CONFLICT",
                    "details": "Company already exists"
                })
            }
        }

        if (!name?.trim()) {
            return sendResponse(res, 200, false, "Insufficient name", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Insufficient data."
            })
        }

        const createObj = {
            user, name, city, address, phone,
            gstNum, panNum
        }

        if (req.file) {
            try {
                const { publicUrl, fileName } = await firebaseController.uploadFileToFirebase(req.file, process.env.USER_FOLDER_PATH);

                createObj.image = {
                    name: fileName,
                    location: publicUrl
                }
            } catch (error) {
                console.log(error)
            }
        }

        const company = await Company.create(createObj)

        if (!company) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        await User.findByIdAndUpdate(user, {
            $set: { company: company?._id }
        })

        return sendResponse(res, 200, true, "success", { company }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

userCtrl.updateCompany = async (req, res) => {
    try {
        const { id } = req.params;

        const company = await Company.findById(id)

        const updateObj = {}

        if (req.file) {
            try {
                if (company?.image?.name) {
                    await firebaseController.deleteFileFromFirebase(company.image.name);
                }

                const { publicUrl, fileName } = await firebaseController.uploadFileToFirebase(req.file, process.env.USER_FOLDER_PATH);

                updateObj.image = {
                    name: fileName,
                    location: publicUrl
                }

            } catch (error) {
                console.log(error)
            }
        }

        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const updatedCompany = await Company.findByIdAndUpdate(id, {
            $set: updateObj
        },
            { new: true }
        )

        if (!updatedCompany) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { company: updatedCompany }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

userCtrl.getACompany = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const company = await Company.findById(id)
            .populate('user', '_id name')
            .populate('bankAccounts')

        if (!company) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: company }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


userCtrl.deleteACompany = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const company = await Company.findByIdAndDelete(id);

        if (!company) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        if (company?.image?.name) {
            await firebaseController.deleteFileFromFirebase(company.image.name);
        }

        return sendResponse(res, 200, true, "success", null, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


// Bank Account CRUD

userCtrl.createBankAccount = async (req, res) => {
    try {
        const { company, party, holder, number, ifsc, bankName,
            bankAddress, ibanNum, upiId } = req.body;

        if (!number?.trim()) {
            return sendResponse(res, 200, false, "Invalid account number", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        const createObj = {
            holder, number, ifsc, bankName,
            bankAddress, ibanNum, upiId
        }

        if (company && isValidObjectId(company)) {
            createObj.company = company;
        }

        const bankAccount = await BankAccount.create(createObj)

        if (!bankAccount) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        if (bankAccount?.company && isValidObjectId(bankAccount.company)) {
            await Company.findByIdAndUpdate(bankAccount.company, {
                $push: { bankAccounts: bankAccount?._id }
            })
        }

        if (party && isValidObjectId(party)) {
            await Party.findByIdAndUpdate(party, {
                $set: { bankAccount: bankAccount?._id }
            })
        }

        return sendResponse(res, 200, true, "success", { bankAccount }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

userCtrl.updateBankAccount = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}

        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const updatedBankAccount = await BankAccount.findByIdAndUpdate(id, {
            $set: updateObj
        },
            { new: true }
        )

        if (!updatedBankAccount) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { bankAccount: updatedBankAccount }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


userCtrl.getABankAccount = async (req, res) => {
    try {

        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const bankAccount = await BankAccount.findById(id);

        if (!bankAccount) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: bankAccount }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

userCtrl.getAllBankAccounts = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const bankName = req.query.bankName;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;

        const filters = {}

        if (searchQuery) { filters.bankName = { $regex: new RegExp(searchQuery, "i") } }
        if (bankName) { filters.bankName = bankName }

        const bankAccounts = await BankAccount.find(filters)
            .sort({ bankName: 1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: bankAccounts }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


userCtrl.deleteABankAccount = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const bankAccount = await BankAccount.findByIdAndDelete(id);

        if (!bankAccount) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", null, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


module.exports = { userCtrl }