const bcrypt = require("bcrypt");
const express = require("express");
const app = express();
const port = 3000;

app.use(express.json());

const admins = require("./routes/admins-routes.js");
const products = require("./routes/products-routes.js");


app.use((req, res, next) => {
    const fs = require("fs");
    const path = require("path");
    const filePathAdmins = path.join(__dirname, "data", "admins.json");
    const filePathProducts = path.join(__dirname, "data", "products.json");
    if (!fs.existsSync(filePathAdmins)) {
        fs.writeFileSync(filePathAdmins, JSON.stringify([], "utf-8"));
    }
    if (!fs.existsSync(filePathProducts)) {
        fs.writeFileSync(filePathProducts, JSON.stringify([], "utf-8"));
    }
    next();
})

// אימות מנהל
const validateAdmin = async (req, res, next) => {
    if (req.method === "GET") {
        return next();
    }
    const fs = require("fs");
    const path = require("path");
    const filePath = path.join(__dirname, "data", "admins.json");
    // req.query קריאת שם משתמש וסיסמא מתוך 
    const username = req.query.username;
    const password = req.query.password;
    let data;
    if (fs.existsSync(filePath)) {
        data = fs.readFileSync(filePath, "utf-8");
    }
    else {
        return res.status(404).json({ Message: "File was not found." });
    }
    // חיפוש מנהל עם שם משתמש וסיסמא תואמים
    const admins = JSON.parse(data);
    const findAdmin = admins.find((admin) => admin.username === username);// מחזיר אובייקט עם הנתונים ששווים לאותו שם משתמש
    if (!findAdmin) {
        res.status(401).json({ Message: "Username do not match." });
        return;
    }
    const validPassword = await bcrypt.compare(password, findAdmin.password);
    if (!validPassword) {
        res.status(401).json({ Message: "Password do not match." });
        return;
    }
    next();
}

app.use("/admins", admins);
app.use("/products", validateAdmin, products);



app.listen(port, () => {
    console.log(`I'm listening at port ${port}!`);
});