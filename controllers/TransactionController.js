const { isValidObjectId, default: mongoose, Types } = require("mongoose");
const { PaymentIn } = require("../models/PaymentIn");
const { Project } = require("../models/Project");
const { PaymentOut } = require("../models/PaymentOut");
const { Invoice } = require("../models/Invoice");
const { OtherExpense } = require("../models/OtherExpense");
const { MaterialReturn } = require("../models/MaterialReturn");
const { MaterialTransfer } = require("../models/MaterialTransfer");
const { PartyToParty } = require("../models/PartyToParty");
const { DebitNote } = require("../models/DebitNote");
const { SiteExpense } = require("../models/SiteExpense");
const { IReceived } = require("../models/IReceived");
const { PartyPayment } = require("../models/PartyPayment");
const { PurchasedMaterial } = require("../models/PurchasedMaterial");
const sendResponse = require("../utils/response")

const txnCtrl = {}


// PAYMENT IN CRUD
txnCtrl.createPaymentIn = async (req, res) => {
    try {
        const {
            date, party, amount, description, payMode, costCode,
            category, files, entryBy, project
        } = req.body

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return sendResponse(res, 200, false, "Invalid project", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid project."
            })
        }

        const createObj = {
            date, amount, description, payMode,
            files, project
        }

        if (isValidObjectId(party)) {
            createObj.party = party
        }
        if (isValidObjectId(costCode)) {
            createObj.costCode = costCode
        }
        if (isValidObjectId(category)) {
            createObj.category = category
        }
        if (isValidObjectId(entryBy)) {
            createObj.entryBy = entryBy
        }

        const paymentIn = await PaymentIn.create(createObj);

        if (!paymentIn) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        if (!existingProject?.parties?.some(item => item?.party?.toString() === party)) {
            await Project.findByIdAndUpdate(project, { $push: { parties: { party: party } } })
        }

        return sendResponse(res, 200, true, "success", { result: paymentIn }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })

    }
}

txnCtrl.updatePaymentIn = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}
        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value?.trim()
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const paymentIn = await PaymentIn.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!paymentIn) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: paymentIn }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.getAPaymentIn = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const paymentIn = await PaymentIn.findById(id)
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!paymentIn) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: paymentIn }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.deleteAPaymentIn = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const paymentIn = await PaymentIn.findByIdAndDelete(id)

        if (!paymentIn) {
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


txnCtrl.getManyPaymentIn = async (req, res) => {
    try {
        const { startDate, endDate, payMode } = req.query;
        const { project } = req.query;

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;
        const filters = { project }

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for (const key of ['category', 'entryBy', 'party', 'costCode']) {
            const value = req.query[key];

            if (isValidObjectId(value)) {
                filters[key] = value
            }
        }

        if (payMode?.trim()) {
            filters.payMode = payMode
        }

        const paymentIns = await PaymentIn.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: paymentIns }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


// PAYMENT OUT CRUD

txnCtrl.createPaymentOut = async (req, res) => {
    try {
        const {
            date, party, amount, description, payMode, costCode,
            category, files, entryBy, project
        } = req.body

        if (!(project && isValidObjectId(project))) {
            return sendResponse(res, 200, false, "Invalid data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return sendResponse(res, 200, false, "Invalid project", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid project."
            })
        }

        const createObj = {
            date, party, amount, description, payMode, costCode,
            category, files, entryBy, project
        }

        const paymentOut = await PaymentOut.create(createObj);

        if (!paymentOut) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        if (!existingProject?.parties?.some(item => item?.party?.toString() === party)) {
            await Project.findByIdAndUpdate(project, { $push: { parties: { party: party } } })
        }

        return sendResponse(res, 200, true, "success", { result: paymentOut }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })

    }
}

txnCtrl.updatePaymentOut = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}
        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value?.trim()
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const paymentOut = await PaymentOut.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!paymentOut) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: paymentOut }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.getAPaymentOut = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const paymentOut = await PaymentOut.findById(id)
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!paymentOut) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: paymentOut }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.deleteAPaymentOut = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const paymentOut = await PaymentOut.findByIdAndDelete(id)

        if (!paymentOut) {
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


txnCtrl.getManyPaymentOut = async (req, res) => {
    try {
        const { startDate, endDate, payMode } = req.query;
        const { project } = req.query;

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;
        const filters = { project }

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for (const key of ['category', 'entryBy', 'party', 'costCode']) {
            const value = req.query[key];

            if (isValidObjectId(value)) {
                filters[key] = value
            }
        }

        if (payMode?.trim()) {
            filters.payMode = payMode
        }

        const paymentOuts = await PaymentOut.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: paymentOuts }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


// SALES INVOICE CRUD

txnCtrl.createInvoice = async (req, res) => {
    try {
        const {
            date, party, prefix, number, dueDate, note,
            items, deduction, amount, files, entryBy, project
        } = req.body

        if (!(project && isValidObjectId(project))) {
            return sendResponse(res, 200, false, "Invalid data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return sendResponse(res, 200, false, "Invalid project", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid project."
            })
        }

        const createObj = {
            date, party, prefix, number, dueDate, note,
            items, deduction, amount, files, entryBy, project
        }

        const invoice = await Invoice.create(createObj);

        if (!invoice) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        if (!existingProject?.parties?.some(item => item?.party?.toString() === party)) {
            await Project.findByIdAndUpdate(project, { $push: { parties: { party: party } } })
        }

        return sendResponse(res, 200, true, "success", { result: invoice }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })

    }
}


txnCtrl.updateInvoice = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}
        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value?.trim()
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const invoice = await Invoice.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!invoice) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: invoice }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.getInvoice = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const invoice = await Invoice.findById(id)
            .populate('party', '_id name')
            .populate('items')
            .populate('deduction')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!invoice) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: invoice }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.deleteInvoice = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const invoice = await Invoice.findByIdAndDelete(id)

        if (!invoice) {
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

txnCtrl.getManyInvoice = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const { project } = req.query;

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;
        const filters = { project }

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for (const key of ['party', 'entryBy']) {
            const value = req.query[key];

            if (isValidObjectId(value)) {
                filters[key] = value
            }
        }

        const invoices = await Invoice.find(filters)
            .populate('party', '_id name')
            .populate('items')
            .populate('deduction')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: invoices }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


// OTHER EXPENSES

txnCtrl.createOtherExpense = async (req, res) => {
    try {
        const {
            date, party, quantity, unit, rate, subtotal,
            extraCharge, discount, gst,
            amount, costCode, note, files, entryBy, project
        } = req.body

        if (!(isValidObjectId(party) && isValidObjectId(project))) {
            return sendResponse(res, 200, false, "Invalid data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return sendResponse(res, 200, false, "Invalid project", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid project."
            })
        }

        const createObj = {
            date, party, quantity, unit, rate, subtotal,
            extraCharge, discount, gst,
            amount, costCode, note, files, entryBy, project
        }

        const otherExpense = await OtherExpense.create(createObj);

        if (!otherExpense) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        if (!existingProject?.parties?.some(item => item?.party?.toString() === party)) {
            await Project.findByIdAndUpdate(project, { $push: { parties: { party: party } } })
        }

        return sendResponse(res, 200, true, "success", { result: otherExpense }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })

    }
}


txnCtrl.updateOtherExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}
        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value?.trim()
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const otherExpense = await OtherExpense.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!otherExpense) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: otherExpense }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.getOtherExpense = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const otherExpense = await OtherExpense.findById(id)
            .populate('party', '_id name')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!otherExpense) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: otherExpense }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.deleteOtherExpense = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const otherExpense = await OtherExpense.findByIdAndDelete(id)

        if (!otherExpense) {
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

txnCtrl.getManyOtherExpense = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const { project } = req.query;

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;
        const filters = { project }

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for (const key of ['party', 'entryBy', 'project']) {
            const value = req.query[key];

            if (isValidObjectId(value)) {
                filters[key] = value
            }
        }

        const otherExpenses = await OtherExpense.find(filters)
            .populate('party', '_id name')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: otherExpenses }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

// MATERIAL RETURN

txnCtrl.createMaterialReturn = async (req, res) => {
    try {
        const {
            date, party, amount, note, refNum, files,
            entryBy, project
        } = req.body

        let { materials } = req.body;

        if (!(project && isValidObjectId(project))) {
            return sendResponse(res, 200, false, "Invalid data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return sendResponse(res, 200, false, "Invalid project", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid project."
            })
        }

        materials = materials?.filter((item, i) => isValidObjectId(item.material))

        const createObj = {
            date, party, amount, note, refNum, files,
            entryBy, project
        }


        const materialReturn = await MaterialReturn.create(createObj);

        if (!materialReturn) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        if (!existingProject?.parties?.some(item => item?.party?.toString() === party)) {
            await Project.findByIdAndUpdate(project, { $push: { parties: { party: party } } })
        }

        return sendResponse(res, 200, true, "success", { result: materialReturn }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.updateMaterialReturn = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}

        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (key === 'materials') {
                updateObj[key] = value?.filter((item, i) => isValidObjectId(item?.material))
            }
            else if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const materialReturn = await MaterialReturn.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!materialReturn) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: materialReturn }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.getMaterialReturn = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const materialReturn = await MaterialReturn.findById(id)
            .populate('materials.material')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!materialReturn) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: materialReturn }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.deleteMaterialReturn = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const materialReturn = await MaterialReturn.findByIdAndDelete(id)

        if (!materialReturn) {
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


txnCtrl.getManyMaterialReturn = async (req, res) => {
    try {
        const { project } = req.query;

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const filterFirst = { project }

        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;

        let pipeline = [
            {
                $match: filterFirst
            },
            {
                $lookup: {
                    from: 'materials',
                    localField: 'materials.material',
                    foreignField: '_id',
                    as: 'materialDetails'
                }
            },
            {
                $unwind: '$materialDetails'
            }
        ];

        if (searchQuery) {
            pipeline.push({
                $match: {
                    'materialDetails.name': { $regex: new RegExp(searchQuery, "i") }
                }
            });
        }

        pipeline.push({
            $lookup: {
                from: 'parties',
                localField: 'entryBy',
                foreignField: '_id',
                as: 'entryByDetails'
            }
        });

        pipeline.push({
            $lookup: {
                from: 'parties',
                localField: 'party',
                foreignField: '_id',
                as: 'partyDetails'
            }
        });

        pipeline.push({
            $lookup: {
                from: 'projects',
                localField: 'project',
                foreignField: '_id',
                as: 'projectDetails'
            }
        });

        pipeline.push(
            { $unwind: '$entryByDetails' },
            { $unwind: '$partyDetails' },
            { $unwind: '$projectDetails' }
        );

        pipeline.push(
            { $sort: { createdAt: -1 } },
            { $skip: (page - 1) * entries },
            { $limit: entries }
        );

        const materialReturns = await MaterialReturn.aggregate(pipeline).exec();

        return sendResponse(res, 200, true, "success", { result: materialReturns }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


// MATERIAL TRANSFER CRUD

txnCtrl.createMaterialTransfer = async (req, res) => {
    try {
        const {
            date, toProject, amount, note, refNum, files,
            entryBy, project
        } = req.body

        let { materials } = req.body;

        if (!(isValidObjectId(toProject) && isValidObjectId(project))) {
            return sendResponse(res, 200, false, "Invalid data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return sendResponse(res, 200, false, "Invalid project", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid project."
            })
        }

        materials = materials?.filter((item, i) => isValidObjectId(item.material))

        const createObj = {
            date, toProject, amount, note, refNum, files,
            entryBy, project
        }

        const materialTransfer = await MaterialTransfer.create(createObj);

        if (!materialTransfer) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: materialTransfer }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.updateMaterialTransfer = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}

        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (key === 'materials') {
                updateObj[key] = value?.filter((item, i) => isValidObjectId(item?.material))
            }
            else if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const materialTransfer = await MaterialTransfer.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!materialTransfer) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: materialTransfer }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.getMaterialTransfer = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const materialTransfer = await MaterialTransfer.findById(id)
            .populate('materials.material')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!materialTransfer) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: materialTransfer }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.deleteMaterialTransfer = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const materialTransfer = await MaterialTransfer.findByIdAndDelete(id)

        if (!materialTransfer) {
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

txnCtrl.getManyMaterialTransfer = async (req, res) => {
    try {

        const { project } = req.query;

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const filterFirst = { project }

        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;

        let pipeline = [
            {
                $match: filterFirst
            },
            {
                $lookup: {
                    from: 'materials',
                    localField: 'materials.material',
                    foreignField: '_id',
                    as: 'materialDetails'
                }
            },
            {
                $unwind: '$materialDetails'
            }
        ];

        if (searchQuery) {
            pipeline.push({
                $match: {
                    'materialDetails.name': { $regex: new RegExp(searchQuery, "i") }
                }
            });
        }

        pipeline.push({
            $lookup: {
                from: 'parties',
                localField: 'entryBy',
                foreignField: '_id',
                as: 'entryByDetails'
            }
        });

        pipeline.push({
            $lookup: {
                from: 'parties',
                localField: 'party',
                foreignField: '_id',
                as: 'partyDetails'
            }
        });

        pipeline.push({
            $lookup: {
                from: 'projects',
                localField: 'project',
                foreignField: '_id',
                as: 'projectDetails'
            }
        });

        pipeline.push(
            { $unwind: '$entryByDetails' },
            { $unwind: '$partyDetails' },
            { $unwind: '$projectDetails' }
        );

        pipeline.push(
            { $sort: { createdAt: -1 } },
            { $skip: (page - 1) * entries },
            { $limit: entries }
        );

        const materialTransfers = await MaterialTransfer.aggregate(pipeline).exec();

        return sendResponse(res, 200, true, "success", { result: materialTransfers }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

// PARTY TO PARTY CRUD

txnCtrl.createPartyToParty = async (req, res) => {
    try {
        const { date, from, to, amount, description,
            costCode, category, files, entryBy, project
        } = req.body;

        if (!(isValidObjectId(project) && isValidObjectId(from) && isValidObjectId(to))) {
            return sendResponse(res, 200, false, "Invalid data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return sendResponse(res, 200, false, "Invalid project", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid project."
            })
        }

        const createObj = {
            date, from, to, amount, description,
            costCode, category, files, entryBy, project
        }

        const result = await PartyToParty.create(createObj)

        if (!result) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.updatePartyToParty = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}
        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value?.trim()
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const partyToParty = await PartyToParty.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!partyToParty) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: partyToParty }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.getPartyToParty = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const partyToParty = await PartyToParty.findById(id)
            .populate('from', '_id name')
            .populate('to', '_id name')
            .populate('costCode')
            .populate('category')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!partyToParty) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: partyToParty }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.deletePartyToParty = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const partyToParty = await PartyToParty.findByIdAndDelete(id)

        if (!partyToParty) {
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


txnCtrl.getManyPartyToParty = async (req, res) => {
    try {
        const { startDate, endDate, project } = req.query;

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;
        const filters = { project }

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for (const key of ['category', 'entryBy', 'from', 'to', 'costCode']) {
            const value = req.query[key];

            if (isValidObjectId(value)) {
                filters[key] = value
            }
        }

        const partyToPartys = await PartyToParty.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: partyToPartys }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


// DEBIT NOTE

txnCtrl.createDebitNote = async (req, res) => {
    try {
        const { date, party, subtotal, gst, amount,
            note, refNum, files, entryBy, project } = req.body;

        let { items } = req.body;

        if (!(isValidObjectId(party) && isValidObjectId(project))) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return sendResponse(res, 200, false, "Invalid project", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid project."
            })
        }

        const createObj = {
            date, party, subtotal, gst, amount,
            note, refNum, files, items, entryBy, project
        }

        if (Array.isArray(items) && items?.length) {
            items = items.filter(item => isValidObjectId(item));

            createObj.items = items;
        }

        const result = await DebitNote.create(createObj);

        if (!result) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        if (!existingProject?.parties?.some(item => item?.party?.toString() === party)) {
            await Project.findByIdAndUpdate(project, { $push: { parties: { party: party } } })
        }

        return sendResponse(res, 200, true, "success", { result }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.updateDebitNote = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}
        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value?.trim()
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const debitNote = await DebitNote.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!debitNote) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: debitNote }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.getDebitNote = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const debitNote = await DebitNote.findById(id)
            .populate('party', '_id name')
            .populate('items')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!debitNote) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: debitNote }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.deleteDebitNote = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const debitNote = await DebitNote.findByIdAndDelete(id)

        if (!debitNote) {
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


txnCtrl.getManyDebitNote = async (req, res) => {
    try {
        const { startDate, endDate, project } = req.query;

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;
        const filters = { project }

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for (const key of ['entryBy', 'party']) {
            const value = req.query[key];

            if (isValidObjectId(value)) {
                filters[key] = value
            }
        }

        const debitNotes = await DebitNote.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: debitNotes }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


// I Received CRUD

txnCtrl.createIReceived = async (req, res) => {
    try {
        const {
            date, party, amount, description, costCode,
            category, files, entryBy, project
        } = req.body;

        if (!(isValidObjectId(party) && isValidObjectId(entryBy) && isValidObjectId(project))) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return sendResponse(res, 200, false, "Invalid project", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid project."
            })
        }

        const createObj = {
            date, party, amount, description, costCode,
            category, files, entryBy, project
        }

        const result = await IReceived.create(createObj)

        if (!result) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        if (!existingProject?.parties?.some(item => item?.party?.toString() === party)) {
            await Project.findByIdAndUpdate(project, { $push: { parties: { party: party } } })
        }

        return sendResponse(res, 200, true, "success", { result }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.updateIReceived = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}
        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value?.trim()
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const iReceived = await IReceived.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!iReceived) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: iReceived }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.getIReceived = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const iReceived = await IReceived.findById(id)
            .populate('party', '_id name')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!iReceived) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: iReceived }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.deleteIReceived = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const iReceived = await IReceived.findByIdAndDelete(id)

        if (!iReceived) {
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

txnCtrl.getManyIReceived = async (req, res) => {
    try {
        const { startDate, endDate, project } = req.query;

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;
        const filters = { project }

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for (const key of ['entryBy', 'party']) {
            const value = req.query[key];

            if (isValidObjectId(value)) {
                filters[key] = value
            }
        }

        const iReceiveds = await IReceived.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: iReceiveds }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


// PARTY PAYMENT (I PAID)

txnCtrl.createPartyPayment = async (req, res) => {
    try {
        const {
            date, party, amount, description, costCode,
            category, files, entryBy, project
        } = req.body;

        if (!(isValidObjectId(party) && isValidObjectId(entryBy) && isValidObjectId(project))) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return sendResponse(res, 200, false, "Invalid project", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid project."
            })
        }

        const createObj = {
            date, party, amount, description, costCode,
            category, files, entryBy, project
        }

        const result = await PartyPayment.create(createObj)

        if (!result) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        if (!existingProject?.parties?.some(item => item?.party?.toString() === party)) {
            await Project.findByIdAndUpdate(project, { $push: { parties: { party: party } } })
        }

        return sendResponse(res, 200, true, "success", { result }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.updatePartyPayment = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}
        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value?.trim()
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const result = await PartyPayment.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!result) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.getPartyPayment = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const result = await PartyPayment.findById(id)
            .populate('party', '_id name')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!result) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.deletePartyPayment = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const result = await PartyPayment.findByIdAndDelete(id)

        if (!result) {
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

txnCtrl.getManyPartyPayment = async (req, res) => {
    try {
        const { startDate, endDate, project } = req.query;

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;
        const filters = { project }

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for (const key of ['entryBy', 'party']) {
            const value = req.query[key];

            if (isValidObjectId(value)) {
                filters[key] = value
            }
        }

        const result = await PartyPayment.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


// SITE EXPENSE (I PAID)

txnCtrl.createSiteExpense = async (req, res) => {
    try {
        const {
            date, party, amount, description, costCode,
            category, files, entryBy, project
        } = req.body;

        if (!(isValidObjectId(party) && isValidObjectId(entryBy) && isValidObjectId(project))) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return sendResponse(res, 200, false, "Invalid project", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid project."
            })
        }

        const createObj = {
            date, party, amount, description, costCode,
            category, files, entryBy, project
        }

        const result = await SiteExpense.create(createObj)

        if (!result) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        if (!existingProject?.parties?.some(item => item?.party?.toString() === party)) {
            await Project.findByIdAndUpdate(project, { $push: { parties: { party: party } } })
        }

        return sendResponse(res, 200, true, "success", { result }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.updateSiteExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}
        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value?.trim()
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const result = await SiteExpense.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!result) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.getSiteExpense = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const result = await SiteExpense.findById(id)
            .populate('party', '_id name')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!result) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

txnCtrl.deleteSiteExpense = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const result = await SiteExpense.findByIdAndDelete(id)

        if (!result) {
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

txnCtrl.getManySiteExpense = async (req, res) => {
    try {
        const { startDate, endDate, project } = req.query;

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;
        const filters = { project }

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for (const key of ['entryBy', 'party']) {
            const value = req.query[key];

            if (isValidObjectId(value)) {
                filters[key] = value
            }
        }

        const result = await SiteExpense.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


txnCtrl.fetchAllTransactions = async (req, res) => {
    try {
        const { project } = req.params;
        const { startDate, endDate, txnType } = req.query;

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return sendResponse(res, 200, false, "Invalid project", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid project."
            })
        }

        const filters = { project }

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for (const key of ['category', 'entryBy', 'party', 'costCode', 'date', 'payMode']) {
            const value = req.query[key];

            if (value !== undefined && value !== null) {
                filters[key] = value
            }
        }

        let kinds = [
            PaymentIn, PaymentOut, Invoice, PurchasedMaterial, OtherExpense,
            MaterialReturn, MaterialTransfer, PartyToParty, DebitNote,
            IReceived, SiteExpense, PartyPayment
        ]

        if (txnType === 'paymentIn') {
            kinds = [PaymentIn]
        }
        else if (txnType === 'paymentOut') {
            kinds = [PaymentOut]
        }
        else if (txnType === 'invoice') {
            kinds = [Invoice]
        }
        else if (txnType === 'materialPurchase') {
            kinds = [PurchasedMaterial]
        }
        else if (txnType === 'otherExpense') {
            kinds = [OtherExpense]
        }
        else if (txnType === 'materialReturn') {
            kinds = [MaterialReturn]
        }
        else if (txnType === 'materialTransfer') {
            kinds = [MaterialTransfer]
        }
        else if (txnType === 'partyToParty') {
            kinds = [PartyToParty]
        }
        else if (txnType === 'debitNote') {
            kinds = [DebitNote]
        }
        else if (txnType === 'iReceived') {
            kinds = [IReceived]
        }
        else if (txnType === 'siteExpense') {
            kinds = [SiteExpense]
        }
        else if (txnType === 'partyPayment') {
            kinds = [PartyPayment]
        }

        const result = await Promise.all(kinds.map(kind => kind.find(filters).sort({ createdAt: -1 })));

        return sendResponse(res, 200, true, "success", { result: result.flat() }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

module.exports = { txnCtrl }