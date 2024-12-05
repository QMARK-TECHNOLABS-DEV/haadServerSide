const { isValidObjectId } = require("mongoose");
const { Category } = require("../models/Category");
const sendResponse = require("../utils/response")

const dataCtrl = {}

dataCtrl.addCategories = async (req, res) => {
    const { list } = req.body;

    try {
        if (!(Array.isArray(list) && list.length > 0)) {
            return res.status(400).json({ msg: 'Invalid list' })
        }

        const allCats = await Category.find({}, { _id: 0, name: 1 })

        const allCatNames = allCats.map((item) => item.name)

        for (const catName of list) {
            if (!allCatNames.includes(catName?.trim())) {
                await Category.create({ name: catName })
            }
        }

        res.status(200).json({ msg: 'success' })
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: "Something went wrong" })
    }
}

dataCtrl.editCategory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({ msg: 'Invalid Id' })
        }

        const { name } = req.body;

        const category = await Category.findByIdAndUpdate(id, {
            $set: { name: name }
        }, { new: true })

        if (!category) {
            return res.status(404).json({ msg: 'Not found' })
        }

        res.status(200).json({ msg: 'success', result: category })
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: "Something went wrong" })
    }
}

dataCtrl.getCategory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({ msg: 'Invalid Id' })
        }

        const category = await Category.findById(id)

        if (!category) {
            return res.status(404).json({ msg: 'Not found' })
        }

        res.status(200).json({ msg: 'success', result: category })
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: "Something went wrong" })
    }
}


dataCtrl.deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({ msg: 'Invalid Id' })
        }

        const category = await Category.findByIdAndDelete(id)

        if (!category) {
            return res.status(404).json({ msg: 'Not found' })
        }

        res.status(200).json({ msg: 'success' })
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: "Something went wrong" })
    }
}


dataCtrl.getManyCategories = async (req, res) => {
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

        const categories = await Category.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: categories })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


module.exports = { dataCtrl }