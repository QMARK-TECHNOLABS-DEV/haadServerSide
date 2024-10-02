const { isValidObjectId } = require("mongoose");
const { Project } = require("../models/Project");
const { Task } = require("../models/Task");
const { MaterialRequest } = require("../models/MaterialRequest");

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
        const { invoicePrefix, invoiceNumber, date, materials,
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

            if (typeof value === 'string' && value?.trim()) {
                updateObj[key] = value
            }
            else if (value) {
                updateObj[key] = value
            }
        }

        const materialRequest = await MaterialRequest.findByIdAndUpdate(id, {
            $set: updateObj
        }, { new: true })

        if (!materialRequest) {
            return res.status(500).json({ msg: 'Unable to create material request' })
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
            return res.status(404).json({ msg: "material request Not Found" })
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


module.exports = { projectCtrl }