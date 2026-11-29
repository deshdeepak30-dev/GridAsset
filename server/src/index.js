import "dotenv/config";
import express from "express";
import cors from "cors";
import api from "./routes/api.js";
import "./db.js";

const app = express();
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://grid-asset.vercel.app"
  ]
}));
app.use(express.json({ limit:"1mb" }));
app.use("/api", api);
app.use((err,_req,res,_next) => {
  console.error(err);
  res.status(500).json({ error:"Unexpected server error" });
});
const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`GridAsset API running at http://localhost:${port}`));
