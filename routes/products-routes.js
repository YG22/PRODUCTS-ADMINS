const bcrypt = require("bcrypt");
const express = require("express");
const router = express.Router();

const fs = require("fs");
const path = require("path");

// data ואז עובר ל routes ה- '..' כדי לצאת תיקייה אחת מעל 
const filePath = path.join(__dirname, "..", "data", "products.json");

// מציג את כל המוצרים
router.get("/", (req, res) => {
    try {
        const data = fs.readFileSync(filePath, "utf-8");
        if (!data) {
            return res.status(200).json({ Message: "No products" });
        }
        const products = JSON.parse(data);
        res.status(200).json(products);
    } catch (error) {
        res.status(400).json({ Message: "Error" });
    }
});

// מחזיר מוצר לפי מזהה
router.get("/:id", (req, res) => {
    const idProduct = req.params.id;
    let data = fs.readFileSync(filePath, "utf-8");
    data = JSON.parse(data);
    const findProduct = data.filter((product) => product.id === idProduct); // מחזיר מערך עם הפריט ששווה לאותו ה id
    if (findProduct.length !== 0) {
        res.status(200).json(findProduct);
    }
    else {
        res.status(404).json({ Message: "No suitable product found." });
    }
});

// יצירת מוצר חדש
router.post("/", (req, res) => {
    const newProduct = req.body;
    let data;
    if (fs.existsSync(filePath)) {
        data = fs.readFileSync(filePath, "utf-8");
    }
    else {
        return res.status(404).json({ Message: "File was not found." });
    }
    const products = data ? JSON.parse(data) : [];
    const findProductId = products.filter((product) => product.id === newProduct.id); // מחזיר מערך עם הפריט ששווה לאותו המזהה
    if (findProductId.length !== 0) {
        res.status(409).json({ Message: "Id exist , send new data." });
        return;
    }
    products.push(newProduct);
    fs.writeFileSync(filePath, JSON.stringify(products, null, 2), "utf-8");
    res.status(201).json(newProduct);
});

// עדכון מוצר
router.put("/:id", (req, res) => {
    const id = req.params.id;
    const dataToUpdate = req.body;
    const name = dataToUpdate.name;
    const price = dataToUpdate.price;
    const quantity = dataToUpdate.quantity;
    const category = dataToUpdate.category;
    let data;
    if (fs.existsSync(filePath)) {
        data = fs.readFileSync(filePath, "utf-8");
    }
    else {
        return res.status(404).json({ Message: "File was not found." });
    }
    const products = JSON.parse(data);
    const findProduct = products.find((product) => product.id === id); // מחזיר אובייקט עם הנתונים ששווה לאותו המזהה
    const index = products.findIndex((product) => product.id === req.params.id);  // מחזיר את המיקום של הפריט במערך 
    if (findProduct === undefined) {
        res.status(404).json({ Message: "The product does not exist." });
        return;
    }

    // בדיקה אם הועבר שם חדש בגוף הבקשה 
    if (name !== undefined) {
        findProduct.name = name;
    }
    else {
        findProduct.name = findProduct.name;
    }

    // בדיקה אם הועבר מחיר חדש בגוף הבקשה
    if (price !== undefined) {
        findProduct.price = Number(price);
    }
    else {
        findProduct.price = Number(findProduct.price);
    }

    // בדיקה אם הועברה כמות חדשה בגוף הבקשה
    if (quantity !== undefined) {
        findProduct.quantity = Number(quantity);
    }
    else {
        findProduct.quantity = Number(findProduct.quantity);
    }

    // בדיקה אם הועברה קטגוריה חדשה בגוף הבקשה
    if (category !== undefined) {
        findProduct.category = category;
    }
    else {
        findProduct.category = findProduct.category;
    }
    //  גורמת לסידור המידע ולקריאה נוחה של המידע בקובץ null , 2 , utf-8 הוספת 
    fs.writeFileSync(filePath, JSON.stringify(products, null, 2), "utf-8");
    res.status(200).json(products[index]);
});


// מחיקת מוצר
router.delete("/:id", (req, res) => {
    const id = req.params.id;
    let data;
    if (fs.existsSync(filePath)) {
        data = fs.readFileSync(filePath, "utf-8");
    }
    else {
        return res.status(404).json({ Message: "File was not found." });
    }
    const products = JSON.parse(data);
    const index = products.findIndex((product) => product.id === id);  // מחזיר את המיקום של הפריט במערך 
    if (index !== -1) {
        const deletedProduct = products[index];
        products.splice(index, 1);
        //  גורמת לסידור המידע ולקריאה נוחה של המידע בקובץ null , 2 , utf-8 הוספת 
        fs.writeFileSync(filePath, JSON.stringify(products, null, 2), "utf-8");
        res.status(200).json({ Message: "Product deleted", products, deletedProduct });
        return;
    }
    else {
        res.status(404).json({ Message: "Product not found." });
        return;
    }
});


module.exports = router;


