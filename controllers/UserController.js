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
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({ msg: 'Unable to find user' })
        }

        const profile = {
            name: user?.name,
            profession: user?.profession,
            phone: user?.phone,
            image: user?.image,
            role: user?.role,
        }

        res.status(200).json({ msg: 'success', profile })
    } catch (error) {
        console.log(error)
        res.status(200).json({ msg: "Internal Server Error" })
    }
}

/* After verification add these fields => 
    name, profession (Business Owner , Employee) 
*/

userCtrl.editProfile = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const { name, profession } = req.body;

        const user = await User.findById(id)
        if (!user) return res.status(404).json({ msg: "user not found" });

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

        if (!updatedUser) return res.status(404).json({ msg: "Failed to update" })

        res.status(200).json({ msg: "Updated successfully" })

    } catch (error) {
        console.log(error)
        res.status(200).json({ msg: "Internal Server Error" })
    }
}


userCtrl.changePassword = async (req, res) => {
    try {
        const { userId, currentPassword, newPassword } = req.body;

        const existingUser = await User.findbyId(userId);
        if (!existingUser) {
            return res.status(404).json({ msg: "User not found" })
        }

        if (!currentPassword?.trim() && !newPassword?.trim()) {
            return res.status(400).json({ msg: "Invalid input" })
        }

        const isValidPassword = await bcrypt.compare(currentPassword, existingUser.password);
        if (!isValidPassword) return res.status(401).json({ msg: "Incorrect Current password" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        const updatedUser = await User.findByIdAndUpdate(userId, {
            $set: { password: hashedPassword }
        }, { new: true })

        if (!updatedUser) {
            return res.status(404).json({ msg: 'Failed to change password' })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(500).json({ msg: "Unable to post feedback" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

userCtrl.createCompany = async (req, res) => {
    try {
        const { user, name, city, address, phone,
            gstNum, panNum } = req.body;

        if (!isValidObjectId(user)) {
            return res.status(400).json({ msg: 'Invalid user id' })
        }

        const existingUser = await User.findOne({ _id: user, role: 'super' });

        if (!existingUser) {
            return res.status(404).json({ msg: 'User not found' })
        }

        // return if company already exists for the user (super admin)
        if (existingUser?.company && isValidObjectId(existingUser?.company)) {
            const existingCompany = await Company.findById(existingUser?.company);

            if (existingCompany) {
                return res.status(409).json({ msg: 'Company already exists' })
            }
        }

        if (!name?.trim()) {
            return res.status(400).json({ msg: 'Invalid name' })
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
            return res.status(500).json({ msg: 'Unable to create' })
        }

        await User.findByIdAndUpdate(user, {
            $set: { company: company?._id }
        })

        res.status(200).json({ msg: 'success', company })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', company: updatedCompany })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

userCtrl.getACompany = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const company = await Company.findById(id)
            .populate('user', '_id name')
            .populate('bankAccounts')

        if (!company) {
            return res.status(404).json({ msg: "company Not Found" })
        }

        res.status(200).json({ msg: 'success', result: company })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


userCtrl.deleteACompany = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const company = await Company.findByIdAndDelete(id);

        if (!company) {
            return res.status(500).json({ msg: "Unable to delete company" })
        }

        if (company?.image?.name) {
            await firebaseController.deleteFileFromFirebase(company.image.name);
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


// Bank Account CRUD

userCtrl.createBankAccount = async (req, res) => {
    try {
        const { company, party, holder, number, ifsc, bankName,
            bankAddress, ibanNum, upiId } = req.body;

        if (!number?.trim()) {
            return res.status(400).json({ msg: 'Invalid account number' })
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
            return res.status(500).json({ msg: 'Unable to create' })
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

        res.status(200).json({ msg: 'success', bankAccount })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', bankAccount: updatedBankAccount })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


userCtrl.getABankAccount = async (req, res) => {
    try {

        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const bankAccount = await BankAccount.findById(id);

        if (!bankAccount) {
            return res.status(404).json({ msg: "Bank Account not Found" })
        }

        res.status(200).json({ msg: 'success', result: bankAccount })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

userCtrl.getAllBankAccounts = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const bankName = req.query.bankName;

        // Paginators
        const page = req.query.page || 1;
        const entries = req.query.entries || 10;
        
        const filters = {}

        if (searchQuery) { filters.bankName = { $regex: new RegExp(searchQuery, "i") } }
        if (bankName) { filters.bankName = bankName }

        const bankAccounts = await BankAccount.find(filters)
            .sort({ bankName: 1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: bankAccounts })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


userCtrl.deleteABankAccount = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const bankAccount = await BankAccount.findByIdAndDelete(id);

        if (!bankAccount) {
            return res.status(500).json({ msg: "Unable to delete Bank Account" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


module.exports = { userCtrl }