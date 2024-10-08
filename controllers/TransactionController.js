const { isValidObjectId } = require("mongoose");
const { PaymentIn } = require("../models/PaymentIn");
const { Project } = require("../models/Project");
const { PaymentOut } = require("../models/PaymentOut");
const { Invoice } = require("../models/Invoice");
const { OtherExpense } = require("../models/OtherExpense");

const txnCtrl = {}


// PAYMENT IN CRUD
txnCtrl.createPaymentIn = async (req, res) => {
    try {
        const {
            date, party, amount, description, payMode, costCode,
            category, files, entryBy, project
        } = req.body

        if (!(project && isValidObjectId(project))) {
            return res.status(400).json({ msg: 'Invalid Data' })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return res.status(400).json({ msg: 'Invalid Project' })
        }

        const createObj = {
            date, party, amount, description, payMode, costCode,
            category, files, entryBy, project
        }

        const paymentIn = await PaymentIn.create(createObj);

        if (!paymentIn) {
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', result: paymentIn })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })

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
            return res.status(500).json({ msg: 'Unable to update' })
        }

        res.status(200).json({ msg: 'success', result: paymentIn })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


txnCtrl.getAPaymentIn = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const paymentIn = await PaymentIn.findById(id)
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!paymentIn) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success', result: paymentIn })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


txnCtrl.deleteAPaymentIn = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const paymentIn = await PaymentIn.findByIdAndDelete(id)

        if (!paymentIn) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


txnCtrl.getManyPaymentIn = async (req, res) => {
    try {
        const {startDate, endDate, payMode }  = req.query;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 10;
        const filters = {}

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for(const key of ['category', 'entryBy', 'party', 'costCode']){
            const value = req.query[key];

            if(isValidObjectId(value)){
                filters[key] = value
            }
        }

        if(payMode?.trim()){
            filters.payMode = payMode
        }

        const paymentIns = await PaymentIn.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: paymentIns })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(400).json({ msg: 'Invalid Data' })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return res.status(400).json({ msg: 'Invalid Project' })
        }

        const createObj = {
            date, party, amount, description, payMode, costCode,
            category, files, entryBy, project
        }

        const paymentOut = await PaymentOut.create(createObj);

        if (!paymentOut) {
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', result: paymentOut })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })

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
            return res.status(500).json({ msg: 'Unable to update' })
        }

        res.status(200).json({ msg: 'success', result: paymentOut })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


txnCtrl.getAPaymentOut = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const paymentOut = await PaymentOut.findById(id)
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!paymentOut) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success', result: paymentOut })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


txnCtrl.deleteAPaymentOut = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const paymentOut = await PaymentOut.findByIdAndDelete(id)

        if (!paymentOut) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


txnCtrl.getManyPaymentOut = async (req, res) => {
    try {
        const {startDate, endDate, payMode }  = req.query;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 10;
        const filters = {}

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for(const key of ['category', 'entryBy', 'party', 'costCode']){
            const value = req.query[key];

            if(isValidObjectId(value)){
                filters[key] = value
            }
        }

        if(payMode?.trim()){
            filters.payMode = payMode
        }

        const paymentOuts = await PaymentOut.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: paymentOuts })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(400).json({ msg: 'Invalid Data' })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return res.status(400).json({ msg: 'Invalid Project' })
        }

        const createObj = {
            date, party, prefix, number, dueDate, note,
            items, deduction, amount, files, entryBy, project
        }

        const invoice = await Invoice.create(createObj);

        if (!invoice) {
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', result: invoice })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })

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
            return res.status(500).json({ msg: 'Unable to update' })
        }

        res.status(200).json({ msg: 'success', result: invoice })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


txnCtrl.getInvoice = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const invoice = await Invoice.findById(id)
            .populate('party', '_id name')
            .populate('items')
            .populate('deduction')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!invoice) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success', result: invoice })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

txnCtrl.deleteInvoice = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const invoice = await Invoice.findByIdAndDelete(id)
           
        if (!invoice) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

txnCtrl.getManyInvoice = async (req, res) => {
    try {
        const {startDate, endDate }  = req.query;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 10;
        const filters = {}

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for(const key of ['party', 'entryBy', 'project']){
            const value = req.query[key];

            if(isValidObjectId(value)){
                filters[key] = value
            }
        }

        const invoices = await Invoice.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: invoices })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(400).json({ msg: 'Invalid Data' })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return res.status(400).json({ msg: 'Invalid Project' })
        }

        const createObj = {
            date, party, quantity, unit, rate, subtotal, 
            extraCharge, discount, gst, 
            amount, costCode, note, files, entryBy, project
        }

        const otherExpense = await OtherExpense.create(createObj);

        if (!otherExpense) {
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', result: otherExpense })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })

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
            return res.status(500).json({ msg: 'Unable to update' })
        }

        res.status(200).json({ msg: 'success', result: otherExpense })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

txnCtrl.getOtherExpense = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const otherExpense = await OtherExpense.findById(id)
            .populate('party', '_id name')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!otherExpense) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success', result: otherExpense })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


txnCtrl.deleteOtherExpense = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const otherExpense = await OtherExpense.findByIdAndDelete(id)

        if (!otherExpense) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

txnCtrl.getManyInvoice = async (req, res) => {
    try {
        const {startDate, endDate }  = req.query;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 10;
        const filters = {}

        if (startDate && endDate) {
            filters.date = {
                $gte: startDate,
                $lte: endDate
            }
        }

        for(const key of ['party', 'entryBy', 'project']){
            const value = req.query[key];

            if(isValidObjectId(value)){
                filters[key] = value
            }
        }

        const invoices = await Invoice.find(filters)
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: invoices })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

module.exports = { txnCtrl }