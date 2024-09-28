const { isValidObjectId } = require("mongoose");
const { User } = require("../models/User");
const { firebaseController } = require("../controllers/FirebaseController")
const bcrypt = require("bcrypt");
const { Feedback } = require("../models/Feedback");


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

        if(content?.trim()){createObj.content = content }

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

        if(!feedback){
            return res.status(500).json({ msg: "Unable to post feedback" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

module.exports = { userCtrl }