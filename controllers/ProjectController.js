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
            return res.status(400).json({ msg: 'Invalid Data' })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return res.status(400).json({ msg: 'Invalid Project' })
        }

        const createObj = {
            project, name, startDate, endDate,
            progressUnit, estimateQty, assignee,
            files, status,
        }

        const task = await Task.create(createObj);

        if (!task) {
            return res.status(500).json({ msg: 'Unable to create task' })
        }

        res.status(200).json({ msg: 'success', result: task })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(500).json({ msg: 'Unable to create task' })
        }

        res.status(200).json({ msg: 'success', result: task })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.getATask = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const task = await Task.findById(id)
            .populate('assignee', '_id name')

        if (!task) {
            return res.status(404).json({ msg: "task Not Found" })
        }

        res.status(200).json({ msg: 'success', result: task })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.getAllTasks = async (req, res) => {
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

        const tasks = await Task.find(filters)
            .populate('assignee', '_id name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: tasks })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const task = await Task.findByIdAndDelete(id)

        if (!task) {
            return res.status(404).json({ msg: "task Not Found" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(400).json({ msg: 'Invalid Data' })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return res.status(400).json({ msg: 'Invalid Project' })
        }

        materials = materials?.filter((item, i) => isValidObjectId(item.material))

        const createObj = {
            invoicePrefix, invoiceNumber, date, materials,
            entryBy, project, note,
            files,
        }

        const materialRequest = await MaterialRequest.create(createObj);

        if (!materialRequest) {
            return res.status(500).json({ msg: 'Unable to create material request' })
        }

        res.status(200).json({ msg: 'success', result: materialRequest })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(500).json({ msg: 'Unable to update' })
        }

        res.status(200).json({ msg: 'success', result: materialRequest })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.getAMaterialRequest = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const materialRequest = await MaterialRequest.findById(id)
            .populate('materials.material')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!materialRequest) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success', result: materialRequest })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


projectCtrl.getManyMaterialRequests = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = req.query.page || 1;
        const entries = req.query.entries || 10;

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

        res.status(200).json({ msg: 'success', result: materialRequests })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


projectCtrl.deleteAMaterialRequest = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const materialRequest = await MaterialRequest.findByIdAndDelete(id)

        if (!materialRequest) {
            return res.status(404).json({ msg: "material request Not Found" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(400).json({ msg: 'Invalid Data' })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return res.status(400).json({ msg: 'Invalid Project' })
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
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', result: purchasedMaterial })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(500).json({ msg: 'Unable to update' })
        }

        res.status(200).json({ msg: 'success', result: purchasedMaterial })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.getAPurchasedMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const purchasedMaterial = await PurchasedMaterial.findById(id)
            .populate('materials.material')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!purchasedMaterial) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success', result: purchasedMaterial })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


projectCtrl.getManyPurchasedMaterials = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = parseInt(req.query.page) || 1;
        const entries = parseInt(req.query.entries) || 10;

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

        res.status(200).json({ msg: 'success', result: purchasedMaterials })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.deleteAPurchasedMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const purchasedMaterial = await PurchasedMaterial.findByIdAndDelete(id)

        if (!purchasedMaterial) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(400).json({ msg: 'Invalid Data' })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return res.status(400).json({ msg: 'Invalid Project' })
        }

        materials = materials?.filter((item, i) => isValidObjectId(item.material))

        const createObj = {
            date, party, challanNum, materials, note,
            entryBy, project,
            files,
        }

        const receivedMaterial = await ReceivedMaterial.create(createObj);

        if (!receivedMaterial) {
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', result: receivedMaterial })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(500).json({ msg: 'Unable to update' })
        }

        res.status(200).json({ msg: 'success', result: receivedMaterial })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.getAReceivedMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const receivedMaterial = await ReceivedMaterial.findById(id)
            .populate('materials.material')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!receivedMaterial) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success', result: receivedMaterial })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.getManyReceivedMaterials = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = req.query.page || 1;
        const entries = req.query.entries || 10;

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

        res.status(200).json({ msg: 'success', result: receivedMaterials })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.deleteAReceivedMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const receivedMaterial = await ReceivedMaterial.findByIdAndDelete(id)

        if (!receivedMaterial) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

// USED MATERIALS

projectCtrl.createUsedMaterial = async (req, res) => {
    try {
        let { entryBy, date, project, material, quantity,
            note, files,
        } = req.body;

        if (!(isValidObjectId(material) && isValidObjectId(project))) {
            return res.status(400).json({ msg: 'Invalid Data' })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return res.status(400).json({ msg: 'Invalid Project' })
        }

        const createObj = {
            entryBy, date, project, material, quantity,
            note, files,
        }

        const usedMaterial = await UsedMaterial.create(createObj);

        if (!usedMaterial) {
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', result: usedMaterial })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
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
            return res.status(500).json({ msg: 'Unable to update' })
        }

        res.status(200).json({ msg: 'success', result: usedMaterial })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.getAUsedMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const usedMaterial = await UsedMaterial.findById(id)
            .populate('material')
            .populate('entryBy', '_id name')
            .populate('project', '_id site')

        if (!usedMaterial) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success', result: usedMaterial })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


projectCtrl.getManyUsedMaterials = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = req.query.page || 1;
        const entries = req.query.entries || 10;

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

        res.status(200).json({ msg: 'success', result: usedMaterials })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.deleteAUsedMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) { return res.status(400).json({ msg: "Invalid Id" }) }

        const usedMaterial = await UsedMaterial.findByIdAndDelete(id)

        if (!usedMaterial) {
            return res.status(404).json({ msg: "Not Found" })
        }

        res.status(200).json({ msg: 'success' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

// Write code to fetch Inventory


// Folder CRUD

projectCtrl.createFolder = async (req, res) => {
    try {
        const { project, name } = req.body;

        if (!isValidObjectId(project)) {
            return res.status(400).json({ msg: 'Invalid id' })
        }

        const existingProject = await Project.findById(project);
        if (!existingProject) {
            return res.status(400).json({ msg: 'Invalid Project' })
        }

        if (!name?.trim()) {
            return res.status(400).json({ msg: 'Invalid Data' })
        }

        const folder = await Folder.create({ project, name })

        if (!folder) {
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', result: folder })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.renameFolder = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({ msg: 'Invalid id' })
        }

        const { name } = req.body;
        if (!name?.trim()) {
            return res.status(400).json({ msg: 'Invalid Data' })
        }

        const folder = await Folder.findByIdAndUpdate(id, {
            $set: { name: name }
        }, { new: true })

        if (!folder) {
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', result: folder })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })

    }
}


projectCtrl.getAFolder = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({ msg: 'Invalid id' })
        }

        const folder = await Folder.findById(id);
        if (!folder) {
            return res.status(404).json({ msg: 'Not Found' })
        }

        res.status(200).json({ msg: 'success', result: folder })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })

    }
}

projectCtrl.getManyFolders = async (req, res) => {
    try {
        const { project } = req.params

        if (!(project && isValidObjectId(project))) {
            return res.status(400).json({ msg: 'Invalid Data' })
        }

        //search query;
        const searchQuery = req.query.search;
        const name = req.query.name;

        // Paginators
        const page = req.query.page || 1;
        const entries = req.query.entries || 10;

        const filters = { project }

        if (searchQuery) { filters.name = { $regex: new RegExp(searchQuery, "i") } }
        if (name) { filters.name = name }

        const folders = await Folder.find(filters)
            .populate('project', '_id site')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: folders })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.deleteAFolder = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({ msg: 'Invalid id' })
        }

        const folder = await Folder.findByIdAndDelete(id);
        if (!folder) {
            return res.status(404).json({ msg: 'Not Found' })
        }

        res.status(200).json({ msg: 'success' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })

    }
}


projectCtrl.updateFilesInFolder = async (req, res) => {
    try {
        const { id, files } = req.body;

        if (!isValidObjectId(id)) {
            return res.status(400).json({ msg: 'Invalid id' })
        }

        const existingfolder = await Folder.findById(id);
        if (!existingfolder) {
            return res.status(404).json({ msg: 'Folder not found' })
        }

        const folder = await Folder.findByIdAndUpdate(id, {
            $set: {
                files: files
            }
        }, { new: true })

        if (!folder) {
            return res.status(500).json({ msg: 'Unable to add' })
        }

        res.status(200).json({ msg: 'success', result: folder })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


projectCtrl.createProject = async (req, res) => {
    try {
        const { site, address, city, startDate,
            endDate, value, team, files
        } = req.body;

        if (!site?.trim()) {
            return res.status(400).json({ msg: 'Invalid site name' })
        }

        const createObj = {
            site, address, city, startDate,
            endDate, value, team, files
        }

        const project = await Project.create(createObj)

        if (!project) {
            return res.status(404).json({ msg: 'Not found' })
        }

        res.status(200).json({ msg: 'success', result: project })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })

    }
}


projectCtrl.updateProject = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({ msg: 'Invalid id' })
        }

        const updateObj = {};

        for (const key of Object.keys(req.body)) {
            const value = req.body[key];

            if (Array.isArray(value)) {
                if (key === 'files') {
                    updateObj[key] = value
                }
                else if(key === 'team' ) {
                    updateObj[key] = value?.filter(item => isValidObjectId(item))
                }
                else if(key === 'parties' ) {
                    updateObj[key] = value?.filter(item => isValidObjectId(item.party))
                }
            }
            else if (typeof value === 'string') {
                if (value.trim()) {
                    updateObj[key] = value
                }
            }
            else if(value !== undefined && value !== null) {
                updateObj[key] = value
            }
        }

        const project = await Project.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!project) {
            return res.status(500).json({ msg: 'Unable to update' })
        }

        res.status(200).json({ msg: 'success', result: project })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


projectCtrl.getAProject = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({ msg: 'Invalid id' })
        }

        const project = await Project.findById(id)
        .populate('team', '_id name')

        if (!project) {
            return res.status(404).json({ msg: 'Not found' })
        }

        res.status(200).json({ msg: 'success', result: project })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


projectCtrl.deleteAProject = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({ msg: 'Invalid id' })
        }

        const project = await Project.findByIdAndDelete(id);

        if (!project) {
            return res.status(404).json({ msg: 'Not found' })
        }

        const kinds = [
            PaymentIn, PaymentOut, Invoice, PurchasedMaterial, OtherExpense,
            MaterialReturn, MaterialTransfer, PartyToParty, DebitNote,
            IReceived, SiteExpense, PartyPayment
        ]

        await Promise.all(kinds.map(kind => kind.deleteMany({project: project}) ));


        res.status(200).json({ msg: 'success' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.getManyProjects = async (req, res) => {
    try {
        //search query;
        const searchQuery = req.query.search;
        const site = req.query.site;

        // Paginators
        const page = req.query.page || 1;
        const entries = req.query.entries || 10;

        const filters = {}

        if (searchQuery) { filters.site = { $regex: new RegExp(searchQuery, "i") } }
        if (site) { filters.site = site }

        // Populate every arrays;
        const projects = await Project.find(filters)
            .populate('team', '_id name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * entries)
            .limit(entries)

        res.status(200).json({ msg: 'success', result: projects })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


// Worker (Party/Labour) CRUD;

projectCtrl.createWorker = async (req, res) => {
    try {
        const { project, party, workForces } = req.body

        if (!(isValidObjectId(project) && isValidObjectId(party))) {
            return res.status(400).json({ msg: 'Invalid id' })
        }

        if (!(Array.isArray(workForces) && (workForces.length > 0) && workForces.every(id => isValidObjectId(id)))) {
            return res.status(400).json({ msg: 'Invalid workforces' })
        }

        const worker = await Worker.create({
            project, party, workForces
        })

        if (!worker) {
            return res.status(500).json({ msg: 'Unable to create' })
        }

        res.status(200).json({ msg: 'success', result: worker })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


projectCtrl.removeWorkForceFromWorker = async (req, res) => {
    try {
        const { worker, workForceObjId } = req.body;

        if (!(isValidObjectId(worker) && isValidObjectId(workForceObjId))) {
            return res.status(400).json({ msg: 'Invalid id' })
        }

        const workerDoc = await Worker.findById(worker)

        if (!workerDoc) {
            return res.status(404).json({ msg: 'Worker not found' });
        }

        const workForces = workerDoc?.workForces?.filter(item => !workForceObjId.equals(item._id))

        workerDoc.workForces = workForces

        await workerDoc.save()

        res.status(200).json({ msg: 'success', result: workerDoc })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.listWorkersByProject = async (req, res) => {
    try {
        const { project } = req.params;

        if (!isValidObjectId(project)) {
            return res.status(400).json({ msg: 'Invalid Id' })
        }

        const workers = await Worker.find({ project: project })
            .populate('project')
            .populate('party')
            .populate('workForces')

        res.status(200).json({ msg: 'success', result: workers })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


// Attendance CRUD

projectCtrl.createAttendance = async (req, res) => {
    try {
        const { project, party, workForce, date, count, isAbsent } = req.body

        if (!(isValidObjectId(project) && isValidObjectId(party) && isValidObjectId(workForce))) {
            return res.status(400).json({ msg: 'Invalid id' })
        }

        const createObj = { project, party, workForce, date, count, isAbsent }

        const workForceDoc = await WorkForce.findById(workForce)

        // default dailyWage should be that of workForce but it can be edited
        if (workForceDoc) {
            createObj.dailyWage = workForceDoc?.shiftSalary
        }

        const attendance = await Attendance.create(createObj)

        res.status(200).json({ msg: 'success', result: attendance })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.updateAttendance = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return res.status(400).json({ msg: 'Invalid Id' })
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
            return res.status(400).json({ msg: 'No valid fields to update' });
        }

        const attendance = await Attendance.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!attendance) {
            return res.status(404).json({ msg: 'Attendance record not found' });
        }

        res.status(200).json({ msg: 'success', result: attendance })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}

projectCtrl.getAttendance = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return res.status(400).json({ msg: 'Invalid Id' })
        }

        const attendance = await Attendance.findById(id)
            .populate('project')
            .populate('party')
            .populate('workForce')

        if (!attendance) {
            return res.status(404).json({ msg: 'Attendance record not found' });
        }

        res.status(200).json({ msg: 'success', result: attendance })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


projectCtrl.deleteAttendance = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return res.status(400).json({ msg: 'Invalid Id' })
        }

        const attendance = await Attendance.findByIdAndDelete(id)
        if (!attendance) {
            return res.status(404).json({ msg: 'Attendance record not found' });
        }

        res.status(200).json({ msg: 'success' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


projectCtrl.getManyAttendances = async (req, res) => {
    try {
        const { project } = req.params
        const { status, date } = req.query;

        if (!(isValidObjectId(project) && date)) {
            return res.status(400).json({ msg: 'Invalid Data' })
        }

        //search query;
        const searchQuery = req.query.search;

        // Paginators
        const page = parseInt(req.query.page, 10) || 1;
        const entries = parseInt(req.query.entries, 10) || 10;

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

        res.status(200).json({ msg: 'success', result: attendances })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Internal Server Error" })
    }
}


module.exports = { projectCtrl }