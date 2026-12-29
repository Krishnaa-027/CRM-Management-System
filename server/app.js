const express = require("express")
const cors = require('cors')
const dotenv = require("dotenv")

const cookieParser = require("cookie-parser");
const connectDB = require("./config/db")
const authRoutes = require("./routes/authRoutes");
const leadRoutes = require("./routes/leadRoutes");
const customerRoutes = require("./routes/customerRoutes");



dotenv.config()
const app = express();
app.use(cookieParser()); //token ko get krne k liye


app.use(express.json())

connectDB()


app.get("/",(req,res)=>{
    res.send("My CRM project API is running...")
})


//Authentication Routes  localhost:5000/api/auth/register
app.use("/api/auth", authRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/customers", customerRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, ()=>{
   console.log(`Server start at localhost: ${PORT}`)
})






