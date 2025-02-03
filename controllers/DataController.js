const { isValidObjectId } = require("mongoose");
const { Category } = require("../models/Category");
const sendResponse = require("../utils/response")

const dataCtrl = {}

dataCtrl.addCategories = async (req, res) => {
    const { list } = req.body;

    try {
        if (!(Array.isArray(list) && list.length > 0)) {
            return sendResponse(res, 200, false, "Invalid list", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid list."
            })

        }

        const allCats = await Category.find({}, { _id: 0, name: 1 })

        const allCatNames = allCats.map((item) => item.name)

        for (const catName of list) {
            if (!allCatNames.includes(catName?.trim())) {
                await Category.create({ name: catName })
            }
        }

        sendResponse(res, 200, true, "success", null, null)
    } catch (error) {
        console.log(error)

        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

dataCtrl.editCategory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })

        }

        const { name } = req.body;

        const category = await Category.findByIdAndUpdate(id, {
            $set: { name: name }
        }, { new: true })

        if (!category) {
            return sendResponse(res, 200, false, "Not Found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not Found."
            })

        }

        sendResponse(res, 200, true, "success", { category }, null)
    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

dataCtrl.getCategory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })

        }

        const category = await Category.findById(id)

        if (!category) {
            return sendResponse(res, 200, false, "Not Found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not Found."
            })
        }

        sendResponse(res, 200, true, "success", { category }, null)
    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


dataCtrl.deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const category = await Category.findByIdAndDelete(id)

        if (!category) {
            return sendResponse(res, 200, false, "Not Found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not Found."
            })
        }

        sendResponse(res, 200, true, "success", null, null)

    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


dataCtrl.getManyCategories = async (req, res) => {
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

        const categories = await Category.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        sendResponse(res, 200, true, "success", { categories }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


module.exports = { dataCtrl }