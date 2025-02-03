const { isValidObjectId, default: mongoose } = require("mongoose");
const { Item } = require("../models/Item");
const { Section } = require("../models/Section");
const { Quotation } = require("../models/Quotation");
const sendResponse = require("../utils/response")

const quoteCtrl = {};

// ITEM CRUD

quoteCtrl.createItem = async (req, res) => {
    try {
        const { name, itemCode, quantity, unit, rate, gst, amount,
            description, taxCode, costCode } = req.body;

        if (!name?.trim()) {
            return sendResponse(res, 200, false, "Insufficient data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Insufficient data."
            })
        }

        const createObj = {
            name, itemCode, quantity, unit, rate, gst, amount,
            description, taxCode
        }

        if (costCode && isValidObjectId(costCode)) {
            createObj.costCode = costCode
        }

        const item = await Item.create(createObj);
        if (!item) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: item }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

quoteCtrl.updateItem = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const { costCode, ...rest } = req.body;

        const updateObj = {};

        for (const key of Object.keys(rest)) {
            const value = rest[key]

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        if (costCode && isValidObjectId(costCode)) {
            updateObj.costCode = costCode;
        }

        const item = await Item.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!item) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: item }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


quoteCtrl.getAnItem = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const item = await Item.findById(id)
            .populate('costCode', '_id name')

        if (!item) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: item }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

quoteCtrl.getAllItems = async (req, res) => {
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

        const items = await Item.find(filters)
            .populate('costCode', '_id name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: items }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

quoteCtrl.deleteAnItem = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const item = await Item.findByIdAndDelete(id);
        if (!item) {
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


// Section CRUD

quoteCtrl.createSection = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name?.trim()) {
            return sendResponse(res, 200, false, "Insufficient data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Insufficient data."
            })
        }

        const createObj = {
            name
        }

        const section = await Section.create(createObj);
        if (!section) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: section }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

quoteCtrl.updateSection = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const { name, children, items } = req.body;

        const updateObj = {};

        if (name?.trim()) {
            updateObj.name = name;
        }

        if (Array.isArray(children) && children?.length) {
            updateObj.children = children.filter((child) => isValidObjectId(child))
        }

        if (Array.isArray(items) && items?.length) {
            updateObj.items = items.filter((item) => isValidObjectId(item))
        }

        const section = await Section.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!section) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })

        }

        return sendResponse(res, 200, true, "success", { result: section }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

quoteCtrl.getASection = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const section = await Section.findById(id)
            .populate('children')
            .populate('items')


        if (!section) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: section }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

quoteCtrl.getAllSections = async (req, res) => {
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

        const sections = await Section.find(filters)
            .populate('children')
            .populate('items')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: sections }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


quoteCtrl.deleteASection = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const section = await Section.findByIdAndDelete(id);

        if (!section) {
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

// QUOTATION CRUD

quoteCtrl.createQuotation = async (req, res) => {
    try {
        const { from, name, date, party, extraCharges,
            discount, terms, bankAccount, sections, items } = req.body;

        if (!from || !isValidObjectId(from)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const createObj = {
            from, name, prefix: 'QT-', date, party,
            extraCharges, discount, terms, items: []
        }

        const maxDoc = await Quotation.findOne().sort({ number: -1 }).lean();

        if (maxDoc?.number && !isNaN(maxDoc?.number)) {
            createObj.number = maxDoc.number + 1;
        } else {
            createObj.number = 1;
        }

        if (bankAccount && isValidObjectId(bankAccount)) {
            createObj.bankAccount = bankAccount
        }

        if (Array.isArray(sections) && sections?.length) {
            createObj.sections = sections.filter(section => isValidObjectId(section))
        }

        if (Array.isArray(items) && items?.length) {
            createObj.items = items.filter(item => isValidObjectId(item))
        }

        const quotation = await Quotation.create(createObj);

        if (!quotation) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: quotation }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


quoteCtrl.updateQuotation = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const existingQuotation = await Quotation.findById(id);

        if(!existingQuotation){
            return sendResponse(res, 200, false, "Quotation not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        const { number, party, bankAccount, sections, items, ...rest } = req.body;

        const updateObj = {};

        for (const key of Object.keys(rest)) {
            const value = rest[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        if (number && !isNaN(number)) {
            const exist = await Quotation.findOne({ number }).lean();

            const maxDoc = await Quotation.findOne().sort({ number: -1 }).lean();

            if (exist && (exist._id != id)) {
                updateObj.number = maxDoc.number + 1
            } else {
                updateObj.number = number;
            }
        }

        if (party && isValidObjectId(party)) {
            updateObj.party = party;
        }

        if (bankAccount && isValidObjectId(bankAccount)) {
            updateObj.bankAccount = bankAccount;
        }

        if (Array.isArray(sections) && sections?.length) {
            updateObj.sections = sections.filter(section => isValidObjectId(section))
        }

        if (Array.isArray(items) && items?.length) {
            updateObj.items = items.filter(item => isValidObjectId(item))
        }

        const quotation = await Quotation.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!quotation) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: quotation }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


quoteCtrl.getAQuotation = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const quotation = await Quotation.findById(id)
            .populate('from', '_id name title phone role')
            .populate('bankAccount', '_id accHolder bankName')
            .populate('sections')
            .populate('items')


        if (!quotation) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: quotation }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

quoteCtrl.getAllQuotations = async (req, res) => {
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

        const quotations = await Quotation.find(filters)
            .populate('from', '_id name title phone role')
            .populate('bankAccount')
            .populate('sections')
            .populate('items')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

            return sendResponse(res, 200, true, "success", { result: quotations }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


quoteCtrl.deleteAQuotation = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const quotation = await Quotation.findByIdAndDelete(id);
        if (!quotation) {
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

const deepCopyItemsArray = async (items) => {
    if (!items || !items.length) {
        return []
    };

    return await Promise.all(items.map(async (itemId) => {
        const item = await Item.findById(itemId).lean();
        if (!item) return null;

        const newItem = new Item({
            ...item,
            _id: new mongoose.Types.ObjectId(),
        })

        await newItem.save();

        return newItem._id;
    }))
}


const deepCopySectionArray = async (sections) => {
    if (!sections || !sections.length) {
        return [];
    }

    return await Promise.all(sections.map(async (sectionId) => {
        const section = await Section.findById(sectionId).lean();

        const newChildren = await deepCopySectionArray(section.children || []);

        const newItems = await deepCopyItemsArray(section.items || []);

        const newSection = new Section(
            {
                ...section,
                _id: new mongoose.Types.ObjectId(),
                children: newChildren,
                items: newItems.filter(itemId => itemId !== null),
            }
        )

        await newSection.save();

        return newSection._id;
    }
    ))
}

quoteCtrl.duplicateQuotation = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })

        }

        const mainDoc = await Quotation.findById(id).lean();
        if (!mainDoc) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        const newItems = await deepCopyItemsArray(mainDoc.items || []);

        const newSections = await deepCopySectionArray(mainDoc.sections || []);

        const maxDoc = await Quotation.findOne().sort({ number: -1 }).lean();

        const newMainDoc = new Quotation({
            ...mainDoc,
            _id: new mongoose.Types.ObjectId(),
            name: "Copy of " + mainDoc.name,
            number: maxDoc.number ? maxDoc.number + 1 : 1,
            items: newItems,
            sections: newSections
        })

        const duplicate = await newMainDoc.save();

        if (!duplicate) {
            return sendResponse(res, 200, false, "Unable to duplicate", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: duplicate }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

module.exports = { quoteCtrl }