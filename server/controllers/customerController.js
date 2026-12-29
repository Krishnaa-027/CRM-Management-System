const Customer = require("../models/Customer");
const Lead = require("../models/Lead");
const mongoose = require("mongoose");


// 1. CREATE CUSTOMER 
const createCustomer = async(req,res)=>{
    try {
       
        const {
            name,
            email,
            phone,
            company,
            address,
            city,
            customerType,
            source,
            assignedTo
        } = req.body;

        if(!name || !phone){
            return res.status(400).json({
                success:false,
                message:"Name and phone are required"
            })
        }

        const customer = await Customer.create({
            name,
            email,
            phone,
            company,
            address,
            city,
            customerType,
            source,
            assignedTo: assignedTo || null,
            createdBy:req.user._id
        })

        res.status(200).json({
            success:"true",
            message:"Customer created successfully",
            customer
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
}



// 2. Display all customers
const getAllCustomers = async (req, res) => {
    try {
        const customers = await Customer.find()
           .populate("assignedTo","name email")
           .populate("createdBy", "name email")
           .populate("leadId", "name course status")
           .sort({createdAt: -1});

         res.status(200).json({
            success: true,
            total: customers.length,
            customers,
        });
    } catch (error) {
         res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};



// 3. Single Customer
const getSingleCustomer = async (req, res) => {
    try {
        const {id} = req.params;

        if(!mongoose.isValidObjectId(id)){
             return res.status(400).json({
                success: false,
                message: "Invalid Customer ID",
            });
        }

        const customer = await Customer.findById(id)
            .populate("assignedTo","name email")
            .populate("createdBy", "name email")
            .populate("leadId", "name course status")

        if(!customer){
             return res.status(404).json({
                success: false,
                message: "Customer not found",
            });
        }

        res.status(200).json({
                success: true,
                customer
            });
    } catch (error) {
         res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};



// 4. UPDATE customer
const updateCustomer = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Customer ID"
            });
        }

        const allowedFields = [
            "name",
            "email",
            "phone",
            "company",
            "address",
            "city",
            "customerType",
            "source",
            "assignedTo"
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

        const customer = await Customer.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        )
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email");

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Lead updated successfully",
            customer
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



// 5. DELETE customer
const deleteCustomer = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Customer ID"
            });
        }

        const customer = await Customer.findByIdAndDelete(id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Customer deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};




//6. Convert Lead To Customer
const convertLeadToCustomer = async(req,res)=>{
    try {
        const {leadId} = req.params

        if(!mongoose.isValidObjectId(leadId)){
            return res.status(400).json({
                success: false,
                message: "Invalid Lead ID"
            });
        }


        //Find Lead
        const lead = await Lead.findById(leadId);

        if(!lead){
            return res.status(404).json({
                success: false,
                message: "Lead not found"
            });
        }


        //CHECK LEAD STATUS
        if(lead.status === "Converted"){
            return res.status(400).json({
                success: false,
                message: "Lead is already converted"
            });
        }


        //CHECK EXISTING CUSTOMER
        const existingCustomer = await Customer.findOne({
            leadId: lead._id
        })

        if(existingCustomer){
            return res.status(400).json({
                success: false,
                message: "Customer is already created from this lead."
            });
        }

        const customer = await Customer.create({
            name: lead.name,
            email: lead.name,
            phone: lead.phone,

            city: lead.city,
            source: lead.source,

            customerType: "Individual",

            leadId: lead._id,

            createdBy: req.user._id,

            assignedTo: lead.assignedTo || req.user._id
        })


        //Update lead status
        lead.status = "Converted";

        await lead.save();

        res.status(201).json({
            success: true,
            message: "Lead converted into customer successfully",
            customer
        });

        
    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });        
    }
}


// Employee Lead ID bhejega.
// MongoDB se lead find hogi.
// Check hoga ki Lead phele convert to nahi hui.
// Lead ki information se Customer create hoga.
// Customer mein original leadId save hoga.
// Lead ka status Converted ho jayega.


// --------------------lead create--
// leads collection mein status Converted hoga.
// customer collection mein new customer create hoga.
// Customer ke leadId mein original Lead ID hogi





module.exports = {
    createCustomer,
    getAllCustomers,
    getSingleCustomer,
    updateCustomer,
    deleteCustomer,
    convertLeadToCustomer
}