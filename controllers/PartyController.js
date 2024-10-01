const { isValidObjectId } = require("mongoose");
const { GST } = require("../models/Gst");
const { Identity } = require("../models/Identity");
const { Party } = require("../models/Party");
const { firebaseController } = require("./FirebaseController");

const partyCtrl = {};

// Identiity CRUD

partyCtrl.createIdentity = async (req, res) => {
    try {
        const { aadhaar, esi,uan, pan , party} = req.body;

        if (!aadhaar?.trim()) {
            return res.status(400).json({ msg: "Invalid aadhaar" })
        }

        const createObj = {aadhaar, esi,uan, pan};

        const identity = await Identity.create(createObj)

        if (!identity) {
            return res.status(500).json({ msg: 'Unable to create identity' })
        }

        if(party && isValidObjectId(party)){
            await Party.findByIdAndUpdate(party, {
                $set: {identity : identity?._id}
            })
        }

        res.status(200).json({ msg: 'success', result: identity })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


partyCtrl.updateIdentity = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const updateObj = {};

        for(const key of Object.keys(req.body)){
            const value = req.body[key]

            if(typeof value === 'string' && value.trim()){
                updateObj[key] = value
            }
        }

        const identity = await Identity.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!identity) {
            return res.status(500).json({ msg: 'Unable to update identity' })
        }

        res.status(200).json({ msg: 'success', result: identity })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


partyCtrl.getAnIdentity = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const identity = await Identity.findById(id);
        if (!identity) {
            return res.status(404).json({ msg: "identity Not Found" })
        }

        res.status(200).json({ msg: 'success', result: identity })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


partyCtrl.deleteAnIdentity = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const identity = await Identity.findByIdAndDelete(id);
        if (!identity) {
            return res.status(500).json({ msg: "Unable to delete identity" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


// GST CRUD

partyCtrl.createGst = async (req, res) => {
    try {
        const { number, businessName, state, billingAddress , party} = req.body;

        if (!number?.trim()) {
            return res.status(400).json({ msg: "Invalid number" })
        }

        const createObj = {number, businessName, state, billingAddress};

        const gst = await GST.create(createObj)

        if (!gst) {
            return res.status(500).json({ msg: 'Unable to create gst' })
        }

        if(party && isValidObjectId(party)){
            await Party.findByIdAndUpdate(party, {
                $set: {gst : gst?._id}
            })
        }


        res.status(200).json({ msg: 'success', result: gst })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


partyCtrl.updateGst = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const updateObj = {};

        for(const key of Object.keys(req.body)){
            const value = req.body[key]

            if(typeof value === 'string' && value.trim()){
                updateObj[key] = value
            }
        }

        const gst = await GST.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!gst) {
            return res.status(500).json({ msg: 'Unable to update gst' })
        }

        res.status(200).json({ msg: 'success', result: gst })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


partyCtrl.getAGst = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const gst = await GST.findById(id);
        if (!gst) {
            return res.status(404).json({ msg: "gst Not Found" })
        }

        res.status(200).json({ msg: 'success', result: gst })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

partyCtrl.deleteGst = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const gst = await GST.findByIdAndDelete(id);
        if (!gst) {
            return res.status(500).json({ msg: "Unable to delete gst" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


// Party CRUD

partyCtrl.createParty = async (req, res) => {
    try {
        const { name, phone, type } = req.body;
        // role field is to be added later while adding the party to a project

        if (!name?.trim()) {
            return res.status(400).json({ msg: "Invalid name" })
        }

        const createObj = {name, phone, type};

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

        const party = await Party.create(createObj)

        if (!party) {
            return res.status(500).json({ msg: 'Unable to create party' })
        }

        res.status(200).json({ msg: 'success', result: party })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


partyCtrl.updateParty = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const updateObj = {};

        for(const key of Object.keys(req.body)){
            const value = req.body[key]

            if(typeof value === 'string' && value.trim()){
                updateObj[key] = value
            }
        }

        const party = await Party.findById(id)

        if (req.file) {
            try {
                if (party?.image?.name) {
                    await firebaseController.deleteFileFromFirebase(party.image.name);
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

        const updatedParty = await Party.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!updatedParty) {
            return res.status(500).json({ msg: 'Unable to update party' })
        }

        res.status(200).json({ msg: 'success', result: updatedParty })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


partyCtrl.getAParty = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const party = await Party.findById(id)
        .populate('identity')
        .populate('bankAccount')
        .populate('gst')

        if (!party) {
            return res.status(404).json({ msg: "party Not Found" })
        }

        res.status(200).json({ msg: 'success', result: party })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


partyCtrl.deleteParty = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const party = await Party.findByIdAndDelete(id);
        if (!party) {
            return res.status(500).json({ msg: "Unable to delete party" })
        }

        if (party?.image?.name) {
            await firebaseController.deleteFileFromFirebase(party.image.name);
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

module.exports = {partyCtrl}