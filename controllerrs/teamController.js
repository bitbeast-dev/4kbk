import mysql2 from "mysql2";
import db from "../config/db.js";
import cloudinary from "../cloudinary/cloud.js";

// Get all home items
const getteam = (req, res) => {
    const sql = "SELECT * FROM team ";
    db.query(sql, (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(result);
        }
    });
};

// Create new home item
const createteam = async(req, res) => {
    const {role} = req.body;
    const files=req.files
    if(!files){
        console.log("No data found")
    }
    // const values=files.map((file)=>{
    //     const images=file.filename;
    //     const originalName=file.originalname;
    //     const team_member=originalName.substring(0,originalName.lastIndexOf(".")) || originalName;
    //     return [images,team_member,role];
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
      const team_member =
        originalName.substring(0, originalName.lastIndexOf(".")) ||
        originalName;

      return [team_member, role || "", result.secure_url];
    });

    const sql = "INSERT INTO team (image, team_member, role) VALUES ?";
    db.query(sql, [values], (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.status(201).json({ id: result.insertId, ...req.body });
        }
    });
};

// Update home item
const updateteam = (req, res) => {
    const { id } = req.params;
    const { role} = req.body;
    const sql = "UPDATE team SET  role = ? WHERE id = ?";
    db.query(sql, [role,id], (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else if (result.affectedRows === 0) {
            res.status(404).json({ error: "Record not found" });
        } else {
            res.json({ id: id, ...req.body });
        }
    });
};

// Delete home item
const deleteteam = (req, res) => {
    const { id } = req.params;
    const sql = "DELETE FROM team WHERE id = ?";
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

export { getteam, createteam, updateteam, deleteteam };
