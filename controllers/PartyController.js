const { isValidObjectId } = require("mongoose");
const { GST } = require("../models/Gst");
const { Identity } = require("../models/Identity");
const { Party } = require("../models/Party");
const { User } = require("../models/User");
const { firebaseController } = require("./FirebaseController");
const sendResponse = require("../utils/response")

const partyCtrl = {};

// Identiity CRUD

partyCtrl.createIdentity = async (req, res) => {
    try {
        const { aadhaar, esi, uan, pan, party } = req.body;

        if (!aadhaar?.trim()) {
            return sendResponse(res, 200, false, "Invalid aadhaar", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid aadhaar."
            })
        }

        const createObj = { aadhaar, esi, uan, pan };

        const identity = await Identity.create(createObj)

        if (!identity) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        if (party && isValidObjectId(party)) {
            await Party.findByIdAndUpdate(party, {
                $set: { identity: identity?._id }
            })
        }

        return sendResponse(res, 200, true, "success", { result: identity }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


partyCtrl.updateIdentity = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const updateObj = {};

        for (const key of Object.keys(req.body)) {
            const value = req.body[key]

            if (typeof value === 'string' && value.trim()) {
                updateObj[key] = value
            }
            else if (value) {
                updateObj[key] = value
            }
        }

        const identity = await Identity.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!identity) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: identity }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


partyCtrl.getAnIdentity = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const identity = await Identity.findById(id);
        if (!identity) {
            return sendResponse(res, 200, false, "Identity Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Identity Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: identity }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


partyCtrl.getAllIdentitys = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;

        const filters = {}

        if (searchQuery) {
            filters.$or = [
                { aadhaar: { $regex: new RegExp(searchQuery, "i") } },
                { esi: { $regex: new RegExp(searchQuery, "i") } },
                { uan: { $regex: new RegExp(searchQuery, "i") } },
                { pan: { $regex: new RegExp(searchQuery, "i") } },
            ]
        }

        const identitys = await Identity.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: identitys }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

partyCtrl.deleteAnIdentity = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const identity = await Identity.findByIdAndDelete(id);
        if (!identity) {
            return sendResponse(res, 200, false, "Unable to delete", null, {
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


// GST CRUD

partyCtrl.createGst = async (req, res) => {
    try {
        const { number, businessName, state, billingAddress, party } = req.body;

        if (!number?.trim()) {
            return sendResponse(res, 200, false, "Invalid number", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid number."
            })
        }

        const createObj = { number, businessName, state, billingAddress };

        const gst = await GST.create(createObj)

        if (!gst) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        if (party && isValidObjectId(party)) {
            await Party.findByIdAndUpdate(party, {
                $set: { gst: gst?._id }
            })
        }

        return sendResponse(res, 200, true, "success", { result: gst }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


partyCtrl.updateGst = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const updateObj = {};

        for (const key of Object.keys(req.body)) {
            const value = req.body[key]

            if (typeof value === 'string' && value.trim()) {
                updateObj[key] = value
            }
            else if (value) {
                updateObj[key] = value
            }
        }

        const gst = await GST.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!gst) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })

        }

        return sendResponse(res, 200, true, "success", { result: gst }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


partyCtrl.getAGst = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const gst = await GST.findById(id);
        if (!gst) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: gst }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


partyCtrl.getAllGsts = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;

        const filters = {}

        if (searchQuery) {
            filters.$or = [
                { number: { $regex: new RegExp(searchQuery, "i") } },
                { businessName: { $regex: new RegExp(searchQuery, "i") } },
                { state: { $regex: new RegExp(searchQuery, "i") } },
                { billingAddress: { $regex: new RegExp(searchQuery, "i") } },
            ]
        }

        const gsts = await GST.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: gsts }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

partyCtrl.deleteGst = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const gst = await GST.findByIdAndDelete(id);
        if (!gst) {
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


// Party CRUD

partyCtrl.createParty = async (req, res) => {
    try {
        const { name, phone, type, image } = req.body;
        // role field is to be added later while adding the party to a project

        if (!name?.trim()) {
            return sendResponse(res, 200, false, "Invalid name", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid name."
            })
        }

        const partyTypes = ['client', 'staff', 'labour', 'investor',
            'material supplier', 'labour contractor', 'equipment supplier',
            'sub contractor']

        if (!partyTypes.includes(type)) {
            return sendResponse(res, 200, false, "Invalid type", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid type."
            })
        }

        const existingParty = await Party.findOne({ phone: phone }).lean();

        if (existingParty) {
            return sendResponse(res, 200, false, "Party with the phone number already exists", null, {
                "statusCode": 409,
                "code": "CONFLICT",
                "details": "Party with the phone number already exists."
            })
        }

        const createObj = { name, phone, type, image };

        const existingUser = await User.findOne({ phone: phone })

        if (existingUser) {
            createObj.hasJoined = true;
        }

        const party = await Party.create(createObj)

        if (!party) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: party }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


partyCtrl.updateParty = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const updateObj = {};

        for (const key of Object.keys(req.body)) {
            const value = req.body[key]

            if (typeof value === 'string' && value.trim()) {
                updateObj[key] = value
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const updatedParty = await Party.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!updatedParty) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: updatedParty }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


partyCtrl.getAParty = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const party = await Party.findById(id)
            .populate('identity')
            .populate('bankAccount')
            .populate('gst')

        if (!party) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: party }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


partyCtrl.getAllPartys = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;

        const filters = {}

        if (searchQuery) {
            filters.$or = [
                { name: { $regex: new RegExp(searchQuery, "i") } },
                { phone: { $regex: new RegExp(searchQuery, "i") } },
                { type: { $regex: new RegExp(searchQuery, "i") } },
                { role: { $regex: new RegExp(searchQuery, "i") } },
            ]
        }

        const partys = await Party.find(filters)
            .populate('identity')
            .populate('bankAccount')
            .populate('gst')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: partys }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

partyCtrl.deleteParty = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const party = await Party.findByIdAndDelete(id);
        if (!party) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        if (party?.image?.name) {
            await firebaseController.deleteFileFromFirebase(party.image.name);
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

module.exports = { partyCtrl }