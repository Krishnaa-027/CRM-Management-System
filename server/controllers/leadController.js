const Lead = require("../models/Lead");
const mongoose = require("mongoose");

// 1. Create Lead
const createLead = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            course,
            source,
            status,
            priority,
            city,
            assignedTo,
            notes,
        } = req.body;

        if (!name || !phone || !course) {
            return res.status(400).json({
                success: false,
                message: "Name, phone and course are required",
            });
        }

        const lead = await Lead.create({
            name,
            email,
            phone,
            course,
            source,
            status,
            priority,
            city,
            assignedTo: assignedTo || null,
            notes,
            createdBy: req.user._id,
        });

        res.status(201).json({
            success: true,
            message: "Lead created successfully",
            lead,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// 2. Display All Lead
const getAllLeads = async (req, res) => {
    try {
        const leads = await Lead.find()
           .populate("assignedTo","name email")
           .populate("createdBy", "name email")
           .sort({createdAt: -1});

         res.status(200).json({
            success: true,
            message: "All leads are below",
            total: leads.length,
            leads,
        });
    } catch (error) {
         res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};



// 3. Get Single Lead
const getSingleLead = async (req, res) => {
    try {
        const {id} = req.params;

        if(!mongoose.isValidObjectId(id)){
             return res.status(400).json({
                success: false,
                message: "Invalid Lead ID",
            });
        }

        const lead = await Lead.findById(id)
            .populate("assignedTo","name email")
            .populate("createdBy", "name email")

        if(!lead){
             return res.status(404).json({
                success: false,
                message: "Lead not found",
            });
        }

        res.status(200).json({
                success: true,
                lead
            });
    } catch (error) {
         res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};



// 4. UPDATE LEAD
const updateLead = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Lead ID"
            });
        }

        const allowedFields = [
            "name",
            "email",
            "phone",
            "course",
            "source",
            "status",
            "priority",
            "city",
            "assignedTo",
            "notes"
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (updateData.assignedTo === "") {
            updateData.assignedTo = null;
        }

        if (
            updateData.assignedTo &&
            !mongoose.isValidObjectId(updateData.assignedTo)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid Employee ID"
            });
        }

        const lead = await Lead.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        )
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email");

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Lead updated successfully",
            lead
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};


// 5. DELETE LEAD
const deleteLead = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Lead ID"
            });
        }

        const lead = await Lead.findByIdAndDelete(id);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Lead deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};



module.exports ={
    createLead,
    getAllLeads,
    getSingleLead,
    updateLead,
    deleteLead
}