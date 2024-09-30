const { isValidObjectId } = require("mongoose");
const { User } = require("../models/User");
const { firebaseController } = require("../controllers/FirebaseController")
const bcrypt = require("bcrypt");
const { Feedback } = require("../models/Feedback");
const { Company } = require("../models/Company");
const { BankDetail } = require("../models/BankDetail");


const userCtrl = {}

userCtrl.editProfile = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const { name, title } = req.body;

        const user = await User.findById(id)
        if (!user) return res.status(404).json({ msg: "user not found" });

        const userUpdater = {};

        if (name?.trim()) { userUpdater.name = name }
        if (title?.trim()) { userUpdater.title = title }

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
        const { name, city, address, phone,
            gstNum, panNum } = req.body;

        if (!name?.trim()) {
            return res.status(400).json({ msg: 'Invalid name' })
        }

        const createObj = {
            name, city, address, phone,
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

            if (value === 'string' && value?.trim()) {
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

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


// Bank Detail CRUD

userCtrl.createBankDetail = async (req, res) => {
    try {
        const { accHolder, accNum, ifsc, bankName,
            bankAddress, ibanNum, upiId } = req.body;

        if (!accNum?.trim()) {
            return res.status(400).json({ msg: 'Invalid name' })
        }

        const createObj = {
            accHolder, accNum, ifsc, bankName,
            bankAddress, ibanNum, upiId
        }

        const bankDetail = await BankDetail.create(createObj)

        if (!bankDetail) {
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', bankDetail })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

userCtrl.updateBankDetail = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}

        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (value === 'string' && value?.trim()) {
                updateObj[key] = value
            }
        }

        const updatedBankDetail = await BankDetail.findByIdAndUpdate(id, {
            $set: updateObj
        },
            { new: true }
        )

        if (!updatedBankDetail) {
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', bankDetail: updatedBankDetail })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


userCtrl.getABankDetail = async (req, res) => {
    try {

        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const bankDetail = await BankDetail.findById(id);

        if (!bankDetail) {
            return res.status(404).json({ msg: "Bank Detail not Found" })
        }

        res.status(200).json({ msg: 'success', result: bankDetail })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


userCtrl.deleteABankDetail = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const BankDetail = await BankDetail.findByIdAndDelete(id);

        if (!BankDetail) {
            return res.status(500).json({ msg: "Unable to delete BankDetail" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


module.exports = { userCtrl }