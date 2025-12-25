const bcrypt = require("bcrypt");
const express = require("express");
const router = express.Router();

const fs = require("fs");
const path = require("path");

// data ואז עובר ל routes ה- '..' כדי לצאת תיקייה אחת מעל 
const filePath = path.join(__dirname, "..", "data", "admins.json");


// מחזיר את כל המנהלים
router.get("/", (req, res) => {
    try {
        const data = fs.readFileSync(filePath, "utf-8");
        if (!data) {
            return res.status(200).json({ Message: "No admins yet." });
        }
        const admins = JSON.parse(data);
        res.status(200).json(admins);
    } catch (error) {
        res.status(400).json({ Message: "Error" });
    }
});


// מחזיר מנהל לפי מזהה

router.get("/:id", (req, res) => {
    const idAdmin = req.params.id;
    let data = fs.readFileSync(filePath, "utf-8");
    data = JSON.parse(data);
    const findAdmin = data.filter((admin) => admin.id === idAdmin); // מחזיר מערך עם הפריט ששווה לאותו ה id
    if (findAdmin.length !== 0) {
        res.status(200).json(findAdmin);
    }
    else {
        res.status(404).json({ Message: "No suitable admin found." });
    }
});

// יצירת מנהל חדש
router.post("/", async (req, res) => {
    const newAdmin = req.body;
    const password = req.body.password;
    const hash = await bcrypt.hash(password, 13);
    let data;
    if (fs.existsSync(filePath)) {
        data = fs.readFileSync(filePath, "utf-8");
    }
    else {
        return res.status(404).json({ Message: "File was not found." });
    }
    const admins = data ? JSON.parse(data) : [];
    const findAdminId = admins.filter((admin) => admin.id === newAdmin.id); // מחזיר מערך עם הפריט ששווה לאותו המזהה
    const findAdminUsername = admins.filter((admin) => admin.username === newAdmin.username);// מחזיר מערך עם הפריט ששוה לאותו שם משתמש
    if ((findAdminId.length !== 0) || (findAdminUsername.length !== 0)) {
        res.status(409).json({ Message: "Id or username exist , send new data." });
        return;
    }
    admins.push({
        id: newAdmin.id,
        name: newAdmin.name,
        username: newAdmin.username,
        password: hash
    })
    //  גורמת לסידור המידע ולקריאה נוחה של המידע בקובץ null , 2 , utf-8 הוספת 
    fs.writeFileSync(filePath, JSON.stringify(admins, null, 2), "utf-8");
    res.status(201).json({ Message: "New admin was added successfully." });
});

// עדכון מנהל
router.put("/:id", async (req, res) => {
    const id = req.params.id;
    const dataToUpdate = req.body;
    const name = dataToUpdate.name;
    const username = dataToUpdate.username;
    const password = dataToUpdate.password;
    const hash = await bcrypt.hash(password, 13);
    let data;
    if (fs.existsSync(filePath)) {
        data = fs.readFileSync(filePath, "utf-8");
    }
    else {
        return res.status(404).json({ Message: "File was not found." });
    }
    const admins = JSON.parse(data);
    const findAdmin = admins.filter((admin) => admin.id === id); // מחזיר מערך עם הפריט ששווה לאותו המזהה
    const index = admins.findIndex((admin) => admin.id === req.params.id);  // מחזיר את המיקום של הפריט במערך 
    const adminUsernames = admins.map(admin => admin.username);// מכניס את שמות המשתמשים של המנהלים לתוך מערך מחרוזות
    const usernameExist = adminUsernames.includes(username);// (ערך בוליאני) בודק אם שם המשתמש של המנהל שהועבר בגוף הבקשה קיים 
    if (findAdmin.length === 0) {
        res.status(404).json({ Message: "Admin does not exist." });
        return;
    }

    // בדיקה אם הועבר שם חדש בגוף הבקשה 
    if (name !== undefined) {
        admins[index].name = name;
    }
    else {
        admins[index].name = admins[index].name;
    }

    // בדיקה אם שם המשתמש קיים במערך וגם שונה ממה שנשלח בגוף הבקשה 
    if (usernameExist && (admins[index].username !== username)) {
        res.status(409).json({ Message: "Username exist , send new data." });
        return;
    }
    else if (username !== undefined) {
        admins[index].username = username;
    }
    else {
        admins[index].username = admins[index].username;
    }

    // בדיקה אם הועברה סיסמא חדשה בגוף הבקשה 
    if (password !== undefined) {
        admins[index].password = hash;
    }
    else {
        admins[index].password = admins[index].password;
    }
    // גורמת לסידור המידע ולקריאה נוחה של המידע null , 2 , utf-8 הוספת 
    fs.writeFileSync(filePath, JSON.stringify(admins, null, 2), "utf-8");
    res.status(200).json(admins[index]);
});

// מחיקת מנהל
router.delete("/:id", (req, res) => {
    const id = req.params.id;
    let data;
    if (fs.existsSync(filePath)) {
        data = fs.readFileSync(filePath, "utf-8");
    }
    else {
        return res.status(404).json({ Message: "File was not found." });
    }
    const admins = JSON.parse(data);
    const index = admins.findIndex((admin) => admin.id === id);  // מחזיר את המיקום של הפריט במערך 
    if (index !== -1) {
        const deletedAdmin = admins[index];
        admins.splice(index, 1);
        fs.writeFileSync(filePath, JSON.stringify(admins, null, 2), "utf-8");
        res.status(200).json({ Message: "Admin deleted", admins, deletedAdmin });
        return;
    }
    else {
        res.status(404).json({ Message: "Admin not found." });
        return;
    }
});


module.exports = router;


