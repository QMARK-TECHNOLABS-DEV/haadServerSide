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
            return res.status(400).json({ msg: 'Insufficient data' })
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
            return res.status(500).json({ msg: 'Unable to create Item' })
        }

        res.status(200).json({ msg: 'success', result: item })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

quoteCtrl.updateItem = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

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
            return res.status(500).json({ msg: 'Unable to update item' })
        }

        res.status(200).json({ msg: 'success', result: item })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


quoteCtrl.getAnItem = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const item = await Item.findById(id)
            .populate('costCode', '_id name')

        if (!item) {
            return res.status(404).json({ msg: "item Not Found" })
        }

        res.status(200).json({ msg: 'success', result: item })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

quoteCtrl.getAllItems = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const name = req.query.name;

        // Paginators
        const page = req.query.page || 1;
        const entries = req.query.entries || 10;

        const filters = {}

        if (searchQuery) { filters.name = { $regex: new RegExp(searchQuery, "i") } }
        if (name) { filters.name = name }

        const items = await Item.find(filters)
            .populate('costCode', '_id name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: items })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

quoteCtrl.deleteAnItem = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const item = await Item.findByIdAndDelete(id);
        if (!item) {
            return res.status(500).json({ msg: "Unable to delete item" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


// Section CRUD

quoteCtrl.createSection = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name?.trim()) {
            return res.status(400).json({ msg: 'Insufficient data' })
        }

        const createObj = {
            name
        }

        const section = await Section.create(createObj);
        if (!section) {
            return res.status(500).json({ msg: 'Unable to create section' })
        }

        res.status(200).json({ msg: 'success', result: section })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

quoteCtrl.updateSection = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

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
            return res.status(500).json({ msg: 'Unable to update section' })
        }

        res.status(200).json({ msg: 'success', result: section })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

quoteCtrl.getASection = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const section = await Section.findById(id)
            .populate('children')
            .populate('items')


        if (!section) {
            return res.status(404).json({ msg: "section Not Found" })
        }

        res.status(200).json({ msg: 'success', result: section })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

quoteCtrl.getAllSections = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const name = req.query.name;

        // Paginators
        const page = req.query.page || 1;
        const entries = req.query.entries || 10;

        const filters = {}

        if (searchQuery) { filters.name = { $regex: new RegExp(searchQuery, "i") } }
        if (name) { filters.name = name }

        const sections = await Section.find(filters)
            .populate('children')
            .populate('items')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: sections })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


quoteCtrl.deleteASection = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const section = await Section.findByIdAndDelete(id);

        if (!section) {
            return res.status(500).json({ msg: "Unable to delete section" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

// QUOTATION CRUD

quoteCtrl.createQuotation = async (req, res) => {
    try {
        const { from, name, date, party, extraCharges,
            discount, terms, bankAccount, sections, items } = req.body;

        if (!from || !isValidObjectId(from)) { return res.status(400).json({ msg: 'Invalid id' }) }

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
            return res.status(500).json({ msg: 'Unable to create quotation' })
        }

        res.status(200).json({ msg: 'success', result: quotation })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


quoteCtrl.updateQuotation = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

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
            return res.status(500).json({ msg: 'Unable to update quotation' })
        }

        res.status(200).json({ msg: 'success', result: quotation })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


quoteCtrl.getAQuotation = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const quotation = await Quotation.findById(id)
            .populate('from', '_id name title phone role')
            .populate('bankAccount', '_id accHolder bankName')
            .populate('sections')
            .populate('items')


        if (!quotation) {
            return res.status(404).json({ msg: "quotation Not Found" })
        }

        res.status(200).json({ msg: 'success', result: quotation })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

quoteCtrl.getAllQuotations = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const name = req.query.name;

        // Paginators
        const page = req.query.page || 1;
        const entries = req.query.entries || 10;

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

        res.status(200).json({ msg: 'success', result: quotations })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


quoteCtrl.deleteAQuotation = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const quotation = await Quotation.findByIdAndDelete(id);
        if (!quotation) {
            return res.status(500).json({ msg: "Unable to delete item" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(400).json({ msg: 'Invalid id' })
        }

        const mainDoc = await Quotation.findById(id).lean();
        if (!mainDoc) {
            return res.status(404).json({ msg: 'Document not found' })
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
            return res.status(500).json({ msg: 'Unable to duplicate' })
        }

        res.status(200).json({ msg: 'success', result: duplicate })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

module.exports = { quoteCtrl }