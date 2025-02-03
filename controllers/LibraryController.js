const { isValidObjectId } = require("mongoose");
const { CostCode } = require("../models/CostCode");
const { Material } = require("../models/Material");
const { WorkForce } = require("../models/WorkForce");
const { DeductionItem } = require("../models/DeductionItem");
const sendResponse = require("../utils/response")

const libCtrl = {}

libCtrl.createCostCode = async (req, res) => {
    try {
        const { name, parent } = req.body;

        if (!name?.trim()) {
            return sendResponse(res, 200, false, "Invalid name", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid name."
            })
        }

        const existing = await CostCode.findOne({ name: name })
        if (existing) {
            return sendResponse(res, 200, false, "Already exists", null, {
                "statusCode": 409,
                "code": "CONFLICT",
                "details": "Already exists."
            })
        }

        const createObj = {};

        createObj.name = name;

        if (parent && isValidObjectId(parent)) {
            createObj.parent = parent;
        }

        const costcode = await CostCode.create(createObj)
        if (!costcode) {
            return sendResponse(res, 200, false, "Unable to create Cost code", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        sendResponse(res, 200, true, "success", { costcode }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


libCtrl.updateCostCode = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid Id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid Id."
            })
        }

        const { name, parent } = req.body;

        const updateObj = {};

        if (name?.trim()) {
            const existing = await CostCode.findOne({ name: name })
            if (existing) {
                return sendResponse(res, 200, false, "Name already exists", null, {
                    "statusCode": 409,
                    "code": "BAD_REQUEST",
                    "details": "Name already exists."
                })

            }
            else {
                updateObj.name = name;
            }
        }

        if (parent && isValidObjectId(parent)) {
            updateObj.parent = parent;
        }

        const costcode = await CostCode.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!costcode) {
            return sendResponse(res, 200, false, "Unable to update Cost code", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        sendResponse(res, 200, true, "success", { costcode }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


libCtrl.getACostCode = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid Id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid Id."
            })
        }

        const costcode = await CostCode.findById(id)
            .populate('parent', '_id name')

        if (!costcode) {
            return sendResponse(res, 200, false, "Cost Code Not Found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Cost Code Not Found."
            })
        }

        sendResponse(res, 200, true, "success", { costcode }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

libCtrl.getAllCostCodes = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const name = req.query.name;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;
        const filters = {}

        if (searchQuery) { filters.name = { $regex: new RegExp(searchQuery, "i") } }
        if (name) { filters.name = name }

        const costcodes = await CostCode.find(filters)
            .populate('parent', '_id name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        sendResponse(res, 200, true, "success", { costcodes }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

libCtrl.deleteACostCode = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid Id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid Id."
            })
        }

        const costcode = await CostCode.findByIdAndDelete(id);
        if (!costcode) {
            return sendResponse(res, 200, false, "Unable to delete Cost Code", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        await CostCode.updateMany({ parent: costcode._id }, { $set: { parent: null } })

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

// Material CRUD

libCtrl.createMaterial = async (req, res) => {
    try {
        const { name, unit, gst, costCode } = req.body;

        if (!name?.trim()) {
            return sendResponse(res, 200, false, "Invalid name", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid name."
            })
        }

        const createObj = { name, unit, gst };

        if (costCode && isValidObjectId(costCode)) {
            createObj.costCode = costCode;
        }

        const material = await Material.create(createObj);

        if (!material) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        sendResponse(res, 200, true, "success", { material }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


libCtrl.updateMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid Id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid Id."
            })
        }

        const { costCode } = req.body;

        const updateObj = {};

        console.log(Object.keys(req.body))

        for (const key of Object.keys(req.body)) {
            const value = req.body[key]

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value;
            }
            else if (typeof value === 'number') {
                updateObj[key] = value;
            }
        }

        if (costCode && isValidObjectId(costCode)) {
            updateObj.costCode = costCode;
        }

        console.log({ updateObj })

        const material = await Material.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!material) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        sendResponse(res, 200, true, "success", { material }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


libCtrl.getAMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid Id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid Id."
            })
        }

        const material = await Material.findById(id)
            .populate('costCode', '_id name')

        if (!material) {
            return sendResponse(res, 200, false, "Material Not Found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Material Not Found."
            })

        }

        sendResponse(res, 200, true, "success", { material }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

libCtrl.getAllMaterials = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const name = req.query.name;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;
        const filters = {}

        if (searchQuery) { filters.name = { $regex: new RegExp(searchQuery, "i") } }
        if (name) { filters.name = name }

        const materials = await Material.find(filters)
            .populate('costCode', '_id name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)


        sendResponse(res, 200, true, "success", { materials }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

libCtrl.deleteAMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid Id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid Id."
            })
        }

        const material = await Material.findByIdAndDelete(id);

        if (!material) {
            return sendResponse(res, 200, false, "Unable to delete", null, {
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


libCtrl.createWorkForce = async (req, res) => {
    try {
        const { type, shiftSalary, costCode } = req.body;

        if (!type?.trim()) {
            return sendResponse(res, 200, false, "Invalid type", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid type."
            })
        }

        const createObj = { type };

        if (typeof shiftSalary === 'number') {
            createObj.shiftSalary = shiftSalary;
        }

        if (costCode && isValidObjectId(costCode)) {
            createObj.costCode = costCode;
        }

        const workForce = await WorkForce.create(createObj);

        if (!workForce) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { workForce }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

libCtrl.updateWorkForce = async (req, res) => {
    try {

        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid Id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid Id."
            })
        }

        const { type, shiftSalary, costCode } = req.body;

        const updateObj = {};

        if (type?.trim()) {
            updateObj.type = type
        }

        if (typeof shiftSalary === 'number') {
            updateObj.shiftSalary = shiftSalary;
        }

        if (costCode && isValidObjectId(costCode)) {
            updateObj.costCode = costCode;
        }

        const workForce = await WorkForce.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true });

        if (!workForce) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { workForce }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

libCtrl.getAWorkForce = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid Id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid Id."
            })
        }

        const workForce = await WorkForce.findById(id);

        if (!workForce) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { workForce }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


libCtrl.deleteAWorkForce = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid Id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid Id."
            })
        }

        const workForce = await WorkForce.findByIdAndDelete(id);

        if (!workForce) {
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

libCtrl.getManyWorkForces = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const name = req.query.name;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;
        const filters = {}

        if (searchQuery) { filters.name = { $regex: new RegExp(searchQuery, "i") } }
        if (name) { filters.name = name }

        const workForces = await WorkForce.find(filters)
            .populate('costCode', '_id name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { workForces }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

// Deduction Item CRUD

libCtrl.createDeductionItem = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name?.trim()) {
            return sendResponse(res, 200, false, "Invalid name", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid name."
            })
        }

        const deductionItem = await DeductionItem.create({ name })

        if (!deductionItem) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { deductionItem }, null)
    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

libCtrl.updateDeductionItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!name?.trim()) {
            return sendResponse(res, 200, false, "Invalid name", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid name."
            })
        }

        const deductionItem = await DeductionItem.findByIdAndUpdate(id, {
            $set: { name: name }
        }, { new: true })

        if (!deductionItem) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { deductionItem }, null)
    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

libCtrl.getADeductionItem = async (req, res) => {
    try {
        const { id } = req.params;

        const deductionItem = await DeductionItem.findById(id)

        if (!deductionItem) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { deductionItem }, null)
    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

libCtrl.deleteADeductionItem = async (req, res) => {
    try {
        const { id } = req.params;

        const deductionItem = await DeductionItem.findByIdAndDelete(id)

        if (!deductionItem) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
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

libCtrl.getManyDeductionItems = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const name = req.query.name;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;
        const filters = {}

        if (searchQuery) { filters.name = { $regex: new RegExp(searchQuery, "i") } }
        if (name) { filters.name = name }

        const deductionItems = await DeductionItem.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { deductionItems }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


module.exports = { libCtrl }