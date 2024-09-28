const { isValidObjectId } = require("mongoose");
const { Item } = require("../models/Item");

const quoteCtrl = {};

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
            if (key?.trim()) {
                updateObj[key] = rest[key];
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

        const item = await Item.findById(id);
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
        const page = req.query.page;
        const entries = req.query.entries;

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

module.exports = { quoteCtrl }