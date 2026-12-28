const express = require("express")
const cors = require('cors')
const dotenv = require("dotenv")

const connectDB = require("./config/db")

dotenv.config()
const app = express();

app.use(express.json())

connectDB()

app.get("/",(req,res)=>{
    res.send("My CRM project API is running...")
})


const PORT = process.env.PORT || 5000;

app.listen(PORT, ()=>{
   console.log(`Server start at localhost: ${PORT}`)
})






