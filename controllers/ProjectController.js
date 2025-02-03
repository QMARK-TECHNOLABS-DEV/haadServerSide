const { isValidObjectId } = require("mongoose");
const { Project } = require("../models/Project");
const { Task } = require("../models/Task");
const { MaterialRequest } = require("../models/MaterialRequest");
const { PurchasedMaterial } = require("../models/PurchasedMaterial");
const { ReceivedMaterial } = require("../models/ReceivedMaterial");
const { UsedMaterial } = require("../models/UsedMaterial");
const { Folder } = require("../models/Folder");
const { Worker } = require("../models/Worker");
const { WorkForce } = require("../models/WorkForce");
const { Attendance } = require("../models/Attendance");

const { PaymentIn } = require("../models/PaymentIn");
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
const sendResponse = require("../utils/response")

const projectCtrl = {};

projectCtrl.addTask = async (req, res) => {
    try {
        const { project, name, startDate, endDate,
            progressUnit, estimateQty, assignee,
            files, status,
        } = req.body;

        if (!(project && isValidObjectId(project) && name?.trim())) {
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
            project, name, startDate, endDate,
            progressUnit, estimateQty, assignee,
            files, status,
        }

        const task = await Task.create(createObj);

        if (!task) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: task }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.editTask = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}

        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value
            }
            else if (value) {
                updateObj[key] = value
            }
        }

        const task = await Task.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!task) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: task }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.getATask = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const task = await Task.findById(id)
            .populate('assignee', '_id name')

        if (!task) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: task }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.getAllTasks = async (req, res) => {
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

        const tasks = await Task.find(filters)
            .populate('assignee', '_id name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: tasks }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const task = await Task.findByIdAndDelete(id)

        if (!task) {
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


// Material Entries

// Material Requests

projectCtrl.createMaterialRequest = async (req, res) => {
    try {
        let { invoicePrefix, invoiceNumber, date, materials,
            entryBy, project, note,
            files,
        } = req.body;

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
            invoicePrefix, invoiceNumber, date, materials,
            entryBy, project, note,
            files,
        }

        const materialRequest = await MaterialRequest.create(createObj);

        if (!materialRequest) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: materialRequest }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


projectCtrl.updateMaterialRequest = async (req, res) => {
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

        const materialRequest = await MaterialRequest.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!materialRequest) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: materialRequest }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.getAMaterialRequest = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const materialRequest = await MaterialRequest.findById(id)
            .populate('materials.material')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!materialRequest) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: materialRequest }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


projectCtrl.getManyMaterialRequests = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;

        let pipeline = [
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
                from: 'projects',
                localField: 'project',
                foreignField: '_id',
                as: 'projectDetails'
            }
        });

        pipeline.push(
            { $unwind: '$entryByDetails' },
            { $unwind: '$projectDetails' }
        );

        pipeline.push(
            { $sort: { createdAt: -1 } },
            { $skip: (page - 1) * entries },
            { $limit: entries }
        );

        const materialRequests = await MaterialRequest.aggregate(pipeline).exec();

        return sendResponse(res, 200, true, "success", { result: materialRequests }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


projectCtrl.deleteAMaterialRequest = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const materialRequest = await MaterialRequest.findByIdAndDelete(id)

        if (!materialRequest) {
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

// MATERIAL PURCHASED

projectCtrl.createPurchasedMaterial = async (req, res) => {
    try {
        let { date, party, materials, extraCharge, discount,
            paymentOut, payMode, bankAccount, costCode,
            note, refNum, entryBy, project,
            files,
        } = req.body;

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
            date, party, materials, extraCharge, discount,
            paymentOut, payMode, bankAccount, costCode,
            note, refNum, entryBy, project,
            files,
        }

        const purchasedMaterial = await PurchasedMaterial.create(createObj);

        if (!purchasedMaterial) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: purchasedMaterial }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


projectCtrl.updatePurchasedMaterial = async (req, res) => {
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

        const purchasedMaterial = await PurchasedMaterial.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!purchasedMaterial) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: purchasedMaterial }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.getAPurchasedMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const purchasedMaterial = await PurchasedMaterial.findById(id)
            .populate('materials.material')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!purchasedMaterial) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: purchasedMaterial }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


projectCtrl.getManyPurchasedMaterials = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;

        let pipeline = [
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
                from: 'projects',
                localField: 'project',
                foreignField: '_id',
                as: 'projectDetails'
            }
        });

        pipeline.push(
            { $unwind: '$entryByDetails' },
            { $unwind: '$projectDetails' }
        );

        pipeline.push(
            { $sort: { createdAt: -1 } },
            { $skip: (page - 1) * entries },
            { $limit: entries }
        );

        const purchasedMaterials = await PurchasedMaterial.aggregate(pipeline).exec();

        return sendResponse(res, 200, true, "success", { result: purchasedMaterials }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.deleteAPurchasedMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const purchasedMaterial = await PurchasedMaterial.findByIdAndDelete(id)

        if (!purchasedMaterial) {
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


// MATERIAL RECEIVED 

projectCtrl.createReceivedMaterial = async (req, res) => {
    try {
        let { date, party, challanNum, materials, note,
            entryBy, project,
            files,
        } = req.body;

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
            date, party, challanNum, materials, note,
            entryBy, project,
            files,
        }

        const receivedMaterial = await ReceivedMaterial.create(createObj);

        if (!receivedMaterial) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: receivedMaterial }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.updateReceivedMaterial = async (req, res) => {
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

        const receivedMaterial = await ReceivedMaterial.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!receivedMaterial) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: receivedMaterial }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.getAReceivedMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const receivedMaterial = await ReceivedMaterial.findById(id)
            .populate('materials.material')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!receivedMaterial) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: receivedMaterial }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.getManyReceivedMaterials = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;

        let pipeline = [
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
                from: 'projects',
                localField: 'project',
                foreignField: '_id',
                as: 'projectDetails'
            }
        });

        pipeline.push(
            { $unwind: '$entryByDetails' },
            { $unwind: '$projectDetails' }
        );

        pipeline.push(
            { $sort: { createdAt: -1 } },
            { $skip: (page - 1) * entries },
            { $limit: entries }
        );

        const receivedMaterials = await ReceivedMaterial.aggregate(pipeline).exec();

        return sendResponse(res, 200, true, "success", { result: receivedMaterials }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.deleteAReceivedMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const receivedMaterial = await ReceivedMaterial.findByIdAndDelete(id)

        if (!receivedMaterial) {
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

// USED MATERIALS

projectCtrl.createUsedMaterial = async (req, res) => {
    try {
        let { entryBy, date, project, material, quantity,
            note, files,
        } = req.body;

        if (!(isValidObjectId(material) && isValidObjectId(project))) {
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
            entryBy, date, project, material, quantity,
            note, files,
        }

        const usedMaterial = await UsedMaterial.create(createObj);

        if (!usedMaterial) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: usedMaterial }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.updateUsedMaterial = async (req, res) => {
    try {
        const { id } = req.params;

        const updateObj = {}

        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const usedMaterial = await UsedMaterial.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!usedMaterial) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: usedMaterial }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.getAUsedMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const usedMaterial = await UsedMaterial.findById(id)
            .populate('material')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!usedMaterial) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: usedMaterial }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


projectCtrl.getManyUsedMaterials = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;

        let pipeline = [
            {
                $lookup: {
                    from: 'materials',
                    localField: 'material',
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
                from: 'projects',
                localField: 'project',
                foreignField: '_id',
                as: 'projectDetails'
            }
        });

        pipeline.push(
            { $unwind: '$entryByDetails' },
            { $unwind: '$projectDetails' }
        );

        pipeline.push(
            { $sort: { createdAt: -1 } },
            { $skip: (page - 1) * entries },
            { $limit: entries }
        );

        const usedMaterials = await UsedMaterial.aggregate(pipeline).exec();

        return sendResponse(res, 200, true, "success", { result: usedMaterials }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.deleteAUsedMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const usedMaterial = await UsedMaterial.findByIdAndDelete(id)

        if (!usedMaterial) {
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

// Write code to fetch Inventory


// Folder CRUD

projectCtrl.createFolder = async (req, res) => {
    try {
        const { project, name } = req.body;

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

        if (!name?.trim()) {
            return sendResponse(res, 200, false, "Invalid data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        const folder = await Folder.create({ project, name })

        if (!folder) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: folder }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.renameFolder = async (req, res) => {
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
        if (!name?.trim()) {
            return sendResponse(res, 200, false, "Invalid data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        const folder = await Folder.findByIdAndUpdate(id, {
            $set: { name: name }
        }, { new: true })

        if (!folder) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: folder }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })

    }
}


projectCtrl.getAFolder = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const folder = await Folder.findById(id);
        if (!folder) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: folder }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })

    }
}

projectCtrl.getManyFolders = async (req, res) => {
    try {
        const { project } = req.params

        if (!(project && isValidObjectId(project))) {
            return sendResponse(res, 200, false, "Invalid data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        //search query;
        const searchQuery = req.query.search;
        const name = req.query.name;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;

        const filters = { project }

        if (searchQuery) { filters.name = { $regex: new RegExp(searchQuery, "i") } }
        if (name) { filters.name = name }

        const folders = await Folder.find(filters)
            .populate('project', '_id site')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        return sendResponse(res, 200, true, "success", { result: folders }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.deleteAFolder = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const folder = await Folder.findByIdAndDelete(id);
        if (!folder) {
            return sendResponse(res, 200, false, "Not found", null, { "statusCode": 404, "code": "NOT_FOUND", "details": "Not found." })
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


projectCtrl.updateFilesInFolder = async (req, res) => {
    try {
        const { id, files } = req.body;

        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const existingfolder = await Folder.findById(id);
        if (!existingfolder) {
            return sendResponse(res, 200, false, "Not found", null, { "statusCode": 404, "code": "NOT_FOUND", "details": "Not found." })
        }

        const folder = await Folder.findByIdAndUpdate(id, {
            $set: {
                files: files
            }
        }, { new: true })

        if (!folder) {
            return sendResponse(res, 200, false, "Unable to add", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: folder }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


projectCtrl.createProject = async (req, res) => {
    try {
        const { site, address, city, startDate,
            endDate, value, team, files
        } = req.body;

        if (!site?.trim()) {
            return sendResponse(res, 200, false, "Invalid site name", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid site name."
            })
        }

        const createObj = {
            site, address, city, startDate,
            endDate, value, team, files
        }

        const project = await Project.create(createObj)

        if (!project) {
            return sendResponse(res, 200, false, "Not found", null, { "statusCode": 404, "code": "NOT_FOUND", "details": "Not found." })
        }

        return sendResponse(res, 200, true, "success", { result: project }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })

    }
}


projectCtrl.updateProject = async (req, res) => {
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
            const value = req.body[key];

            if (Array.isArray(value)) {
                if (key === 'files') {
                    updateObj[key] = value
                }
                else if (key === 'team') {
                    updateObj[key] = value?.filter(item => isValidObjectId(item))
                }
                else if (key === 'parties') {
                    updateObj[key] = value?.filter(item => isValidObjectId(item.party))
                }
            }
            else if (typeof value === 'string') {
                if (value.trim()) {
                    updateObj[key] = value
                }
            }
            else if (value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const project = await Project.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!project) {
            return sendResponse(res, 200, false, "Unable to update", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: project }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


projectCtrl.getAProject = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const project = await Project.findById(id)
            .populate('team', '_id name')?.lean()

        if (!project) {
            return sendResponse(res, 200, false, "Not found", null, { "statusCode": 404, "code": "NOT_FOUND", "details": "Not found." })
        }

        const payIns = await PaymentIn.find({ project: project?._id }, { _id: 0, amount: 1 })
        const payOuts = await PaymentOut.find({ project: project?._id }, { _id: 0, amount: 1 })

        console.log({ payIns, payOuts })

        const totalPayIn = payIns?.reduce((acc, item) => {
            return acc + item?.amount
        }, 0)

        const totalPayOut = payOuts?.reduce((acc, item) => {
            return acc + item?.amount
        }, 0)

        console.log({ totalPayIn, totalPayOut })

        return sendResponse(res, 200, true, "success", { result: { ...project, totalPayIn, totalPayOut } }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


projectCtrl.deleteAProject = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const project = await Project.findByIdAndDelete(id);

        if (!project) {
            return sendResponse(res, 200, false, "Not found", null, { "statusCode": 404, "code": "NOT_FOUND", "details": "Not found." })
        }

        const kinds = [
            PaymentIn, PaymentOut, Invoice, PurchasedMaterial, OtherExpense,
            MaterialReturn, MaterialTransfer, PartyToParty, DebitNote,
            IReceived, SiteExpense, PartyPayment
        ]

        await Promise.all(kinds.map(kind => kind.deleteMany({ project: project })));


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

projectCtrl.getManyProjects = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const site = req.query.site;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 100;

        const filters = {}

        if (searchQuery) { filters.site = { $regex: new RegExp(searchQuery, "i") } }
        if (site) { filters.site = site }

        // Populate every arrays;
        const projects = await Project.find(filters)
            .populate('team', '_id name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)
            .lean()

        const updatedProjects = await Promise.all(
            projects.map(async (project) => {
                const payIns = await PaymentIn.find({ project: project._id }, { amount: 1 });
                const payOuts = await PaymentOut.find({ project: project._id }, { amount: 1 });

                const totalPayIn = payIns.reduce((acc, item) => acc + item.amount, 0);
                const totalPayOut = payOuts.reduce((acc, item) => acc + item.amount, 0);

                return {
                    ...project,
                    totalPayIn,
                    totalPayOut,
                };
            })
        )

        return sendResponse(res, 200, true, "success", { result: updatedProjects }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


// Worker (Party/Labour) CRUD;

projectCtrl.createWorker = async (req, res) => {
    try {
        const { project, party, workForces } = req.body

        if (!(isValidObjectId(project) && isValidObjectId(party))) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        if (!(Array.isArray(workForces) && (workForces.length > 0) && workForces.every(id => isValidObjectId(id)))) {
            return sendResponse(res, 200, false, "Invalid workforces", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        const worker = await Worker.create({
            project, party, workForces
        })

        if (!worker) {
            return sendResponse(res, 200, false, "Unable to create", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        return sendResponse(res, 200, true, "success", { result: worker }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


projectCtrl.removeWorkForceFromWorker = async (req, res) => {
    try {
        const { worker, workForceObjId } = req.body;

        if (!(isValidObjectId(worker) && isValidObjectId(workForceObjId))) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const workerDoc = await Worker.findById(worker)

        if (!workerDoc) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        const workForces = workerDoc?.workForces?.filter(item => !workForceObjId.equals(item._id))

        workerDoc.workForces = workForces

        await workerDoc.save()

        return sendResponse(res, 200, true, "success", { result: workerDoc }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.listWorkersByProject = async (req, res) => {
    try {
        const { project } = req.params;

        if (!isValidObjectId(project)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const workers = await Worker.find({ project: project })
            .populate('project')
            .populate('party')
            .populate('workForces')

        return sendResponse(res, 200, true, "success", { result: workers }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


// Attendance CRUD

projectCtrl.createAttendance = async (req, res) => {
    try {
        const { project, party, workForce, date, count, isAbsent } = req.body

        if (!(isValidObjectId(project) && isValidObjectId(party) && isValidObjectId(workForce))) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const createObj = { project, party, workForce, date, count, isAbsent }

        const workForceDoc = await WorkForce.findById(workForce)

        // default dailyWage should be that of workForce but it can be edited
        if (workForceDoc) {
            createObj.dailyWage = workForceDoc?.shiftSalary
        }

        const attendance = await Attendance.create(createObj)

        return sendResponse(res, 200, true, "success", { result: attendance }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.updateAttendance = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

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

        if (Object.keys(updateObj).length === 0) {
            return sendResponse(res, 200, false, "No valid fields to update", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "No valid fields to update."
            })
        }

        const attendance = await Attendance.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!attendance) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: attendance }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

projectCtrl.getAttendance = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const attendance = await Attendance.findById(id)
            .populate('project')
            .populate('party')
            .populate('workForce')

        if (!attendance) {
            return sendResponse(res, 200, false, "Not found", null, {
                "statusCode": 404,
                "code": "NOT_FOUND",
                "details": "Not found."
            })
        }

        return sendResponse(res, 200, true, "success", { result: attendance }, null)
    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


projectCtrl.deleteAttendance = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return sendResponse(res, 200, false, "Invalid id", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid id."
            })
        }

        const attendance = await Attendance.findByIdAndDelete(id)
        if (!attendance) {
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


projectCtrl.getManyAttendances = async (req, res) => {
    try {
        const { project } = req.params
        const { status, date } = req.query;

        if (!(isValidObjectId(project) && date)) {
            return sendResponse(res, 200, false, "Invalid data", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid data."
            })
        }

        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = parseInt(req.query.page, 10) || 1;
        const entries = parseInt(req.query.entries, 10) || 100;

        const filters = { project, date }

        if (searchQuery) {
            filters.$or = [
                { siteName: { $regex: new RegExp(searchQuery, "i") } },
                { partyName: { $regex: new RegExp(searchQuery, "i") } },
                { workForceType: { $regex: new RegExp(searchQuery, "i") } },
            ]
        }

        if (status === 'true' || status === 'false') {
            filters.isActive = status === 'true';
        }

        const attendances = await Attendance.aggregate([
            {
                $lookup: {
                    from: 'projects',
                    foreignField: '_id',
                    localField: 'project',
                    as: 'projectDetails'
                },
            },
            {
                $unwind: {
                    path: 'projectDetails',
                    preserveNullAndEmptyArrays: true
                },
            },
            {
                $lookup: {
                    from: 'parties',
                    foreignField: '_id',
                    localField: 'party',
                    as: 'partyDetails'
                },

            },
            {
                $unwind: {
                    path: 'partyDetails',
                    preserveNullAndEmptyArrays: true
                },

            },
            {
                $lookup: {
                    from: 'workforces',
                    foreignField: '_id',
                    localField: 'workForce',
                    as: 'workForceDetails'
                },

            },
            {
                $unwind: {
                    path: 'workForceDetails',
                    preserveNullAndEmptyArrays: true
                },

            },
            {
                $addFields: {
                    siteName: { $arrayElemAt: ['$projectDetails.site', 0] },
                    partyName: { $arrayElemAt: ['$partyDetails.name', 0] },
                    workForceType: { $arrayElemAt: ['$workForceDetails.type', 0] },
                },
            },
            {
                $match: filters,
            },
            {
                $project: {
                    siteName: 1,
                    partyName: 1,
                    workForceType: 1,
                    date: 1,
                    count: 1,
                    isAbsent: 1,
                    shifts: 1,
                    dailyWage: 1,
                    isActive: 1,
                    createdAt: 1,
                }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $skip: (page - 1) * entries
            },
            {
                $limit: entries
            }
        ])

        return sendResponse(res, 200, true, "success", { result: attendances }, null)

    } catch (error) {
        console.error(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}


module.exports = { projectCtrl }