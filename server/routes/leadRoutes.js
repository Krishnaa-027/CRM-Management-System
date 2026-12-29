const express = require('express');
const { createLead, getAllLeads, getSingleLead, updateLead, deleteLead} = require('../controllers/leadController');
const router = express.Router();

const protect = require("../middleware/authMiddleware")

// All routes are protected
router.use(protect);




// Create Lead
router.post('/', createLead)


// Get all leads
router.get('/', getAllLeads)


// Get single lead
router.get('/:id', getSingleLead)



//update lead
router.put('/:id', updateLead)


//delete lead
router.delete('/:id', deleteLead)







module.exports = router;
