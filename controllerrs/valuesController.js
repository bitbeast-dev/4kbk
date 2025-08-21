import mysql2 from "mysql2";
import db from "../config/db.js";
import cloudinary from "../cloudinary/cloud.js";

// Get all 4k_values items
const getValues = (req, res) => {
    const sql = "SELECT * FROM 4k_values ORDER BY created_at DESC";
    db.query(sql, (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(result);
        }
    });
};

// Create new 4k_values item
const createValues = async(req, res) => {
    const { description } = req.body;
    const files = req.files;



    // Validate inputs
    if (!files || files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
    }
    if (!description) {
        return res.status(400).json({ error: "Description is required" });
    }

    // const values=files.map((file)=>{
    //     const image=file.filename
    //     return [image,description]
    // })

     const uploadPromises = files.map((file) =>
             cloudinary.uploader.upload(file.path, {
               folder: "4k_vision", // Cloudinary folder name
               use_filename: true,
               unique_filename: false,
             })
           );
       
           const uploadResults = await Promise.all(uploadPromises);
       
           // Prepare values for DB insert
           const values = uploadResults.map((result, index) => {
             const originalName = files[index].originalname;
             const title =
               originalName.substring(0, originalName.lastIndexOf(".")) ||
               originalName;
       
             return [description || "", result.secure_url];
           });
       

    const sql = "INSERT INTO `4k_values` (`image`, `description`   ) VALUES ?";

    db.query(sql, [values], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: err });
        }

        res.status(201).json({
            message: "Values inserted successfully",
            insertedRows: result.affectedRows
        });
    });
};

// Update 4k_values item
const updateValues = (req, res) => {
    const { id } = req.params;
    const { image,description } = req.body;
    const sql = "UPDATE 4k_values SET image =? ,description = ? WHERE id = ?";
    db.query(sql, [image,description], (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else if (result.affectedRows === 0) {
            res.status(404).json({ error: "Record not found" });
        } else {
            res.json({ id: id, ...req.body });
        }
    });
};

// Delete 4k_values item
const deleteValues = (req, res) => {
    const { id } = req.params;
    const sql = "DELETE FROM 4k_values WHERE id = ?";
    db.query(sql, [id], (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else if (result.affectedRows === 0) {
            res.status(404).json({ error: "Record not found" });
        } else {
            
            res.json({message:"data successfully deleted"})
        }
    });
};

export { getValues, createValues, updateValues, deleteValues };
