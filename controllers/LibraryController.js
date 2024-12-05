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
            return res.status(400).json({ msg: "Invalid name" })
        }

        const existing = await CostCode.findOne({ name: name })
        if (existing) { return res.status(409).json({ msg: "Already exist" }) }

        const createObj = {};

        createObj.name = name;

        if (parent && isValidObjectId(parent)) {
            createObj.parent = parent;
        }

        const costcode = await CostCode.create(createObj)
        if (!costcode) {
            return res.status(500).json({ msg: 'Unable to create Cost code' })
        }

        res.status(200).json({ msg: 'success', result: costcode })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


libCtrl.updateCostCode = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const { name, parent } = req.body;

        const updateObj = {};

        if (name?.trim()) {
            const existing = await CostCode.findOne({ name: name })
            if (existing) {
                return res.status(409).json({ msg: "Name already exists" })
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
            return res.status(500).json({ msg: 'Unable to update Cost code' })
        }

        res.status(200).json({ msg: 'success', result: costcode })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


libCtrl.getACostCode = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const costcode = await CostCode.findById(id)
            .populate('parent', '_id name')

        if (!costcode) {
            return res.status(404).json({ msg: "Cost Code Not Found" })
        }

        res.status(200).json({ msg: 'success', result: costcode })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

libCtrl.getAllCostCodes = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const name = req.query.name;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 10;
        const filters = {}

        if (searchQuery) { filters.name = { $regex: new RegExp(searchQuery, "i") } }
        if (name) { filters.name = name }

        const costcodes = await CostCode.find(filters)
            .populate('parent', '_id name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: costcodes })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

libCtrl.deleteACostCode = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const costcode = await CostCode.findByIdAndDelete(id);
        if (!costcode) {
            return res.status(500).json({ msg: "Unable to delete Cost Code" })
        }

        await CostCode.updateMany({ parent: costcode._id }, { $set: { parent: null } })

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

// Material CRUD

libCtrl.createMaterial = async (req, res) => {
    try {
        const { name, unit, gst, costCode } = req.body;

        if (!name?.trim()) {
            return res.status(400).json({ msg: "Invalid name" })
        }

        const createObj = { name, unit, gst };

        if (costCode && isValidObjectId(costCode)) {
            createObj.costCode = costCode;
        }

        const material = await Material.create(createObj);

        if (!material) {
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', result: material })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


libCtrl.updateMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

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
            return res.status(500).json({ msg: 'Unable to update' })
        }

        res.status(200).json({ msg: 'success', result: material })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


libCtrl.getAMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const material = await Material.findById(id)
            .populate('costCode', '_id name')

        if (!material) {
            return res.status(404).json({ msg: "Material Not Found" })
        }

        res.status(200).json({ msg: 'success', result: material })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

libCtrl.getAllMaterials = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const name = req.query.name;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 10;
        const filters = {}

        if (searchQuery) { filters.name = { $regex: new RegExp(searchQuery, "i") } }
        if (name) { filters.name = name }

        const materials = await Material.find(filters)
            .populate('costCode', '_id name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: materials })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

libCtrl.deleteAMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const material = await Material.findByIdAndDelete(id);

        if (!material) {
            return res.status(500).json({ msg: "Unable to delete Cost Code" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


libCtrl.createWorkForce = async (req, res) => {
    try {
        const { type, shiftSalary, costCode } = req.body;

        if (!type?.trim()) {
            return res.status(400).json({ msg: "Invalid type" })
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
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', result: workForce })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

libCtrl.updateWorkForce = async (req, res) => {
    try {

        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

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
        }, {new:true});

        if (!workForce) {
            return res.status(500).json({ msg: 'Unable to update' })
        }

        res.status(200).json({ msg: 'success', result: workForce })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

libCtrl.getAWorkForce = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const workForce = await WorkForce.findById(id);

        if (!workForce) {
            return res.status(404).json({ msg: 'Not found' })
        }

        res.status(200).json({ msg: 'success', result: workForce })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


libCtrl.deleteAWorkForce = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const workForce = await WorkForce.findByIdAndDelete(id);

        if (!workForce) {
            return res.status(404).json({ msg: 'Not found' })
        }

        res.status(200).json({ msg: 'success' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

libCtrl.getManyWorkForces = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const name = req.query.name;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 10;
        const filters = {}

        if (searchQuery) { filters.name = { $regex: new RegExp(searchQuery, "i") } }
        if (name) { filters.name = name }

        const workForces = await WorkForce.find(filters)
            .populate('costCode', '_id name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: workForces })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

// Deduction Item CRUD

libCtrl.createDeductionItem = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name?.trim()) {
            return res.status(400).json({ msg: 'Invalid name' })
        }

        const deductionItem = await DeductionItem.create({ name })

        if (!deductionItem) {
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', result: deductionItem })
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: 'Internal Server Error' })
    }
}

libCtrl.updateDeductionItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!name?.trim()) {
            return res.status(400).json({ msg: 'Invalid name' })
        }

        const deductionItem = await DeductionItem.findByIdAndUpdate(id, {
            $set: { name: name }
        })

        if (!deductionItem) {
            return res.status(500).json({ msg: 'Unable to update' })
        }

        res.status(200).json({ msg: 'success', result: deductionItem })
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: 'Internal Server Error' })
    }
}

libCtrl.getADeductionItem = async (req, res) => {
    try {
        const { id } = req.params;

        const deductionItem = await DeductionItem.findById(id)

        if (!deductionItem) {
            return res.status(404).json({ msg: 'Not found' })
        }

        res.status(200).json({ msg: 'success', result: deductionItem })
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: 'Internal Server Error' })
    }
}

libCtrl.deleteADeductionItem = async (req, res) => {
    try {
        const { id } = req.params;

        const deductionItem = await DeductionItem.findByIdAndDelete(id)

        if (!deductionItem) {
            return res.status(404).json({ msg: 'Not found' })
        }

        res.status(200).json({ msg: 'success' })
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: 'Internal Server Error' })
    }
}

libCtrl.getManyDeductionItems = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const name = req.query.name;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 10;
        const filters = {}

        if (searchQuery) { filters.name = { $regex: new RegExp(searchQuery, "i") } }
        if (name) { filters.name = name }

        const deductionItems = await DeductionItem.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: deductionItems })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


module.exports = { libCtrl }