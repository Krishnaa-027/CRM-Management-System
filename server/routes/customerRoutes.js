const express = require("express");

const router = express.Router();

const { createCustomer, getAllCustomers, getSingleCustomer, updateCustomer, deleteCustomer, convertLeadToCustomer,} = require("../controllers/customerController");
const protect = require("../middleware/authMiddleware");

// All routes protected
router.use(protect);

// Create Customer
router.post("/", createCustomer);


// Display All Customers
router.get("/", getAllCustomers);


// Single Customer
router.get("/:id", getSingleCustomer);


// Update Customer
router.put("/:id", updateCustomer);


// Delete Customer
router.delete("/:id", deleteCustomer);


// Convert Lead to Customer
router.post("/convert/:leadId", convertLeadToCustomer);
// http://localhost:5000/api/customers/convert/LEAD_ID



// // Search Customer
// router.get("/search", searchCustomers);




module.exports = router;