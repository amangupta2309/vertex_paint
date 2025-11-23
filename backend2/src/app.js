import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";
import authAdminRoutes from "./routes/admin/auth.js";
import adminRoutes from "./routes/admin/admin.js";
import cookieParser from "cookie-parser";
import categoryRoutes from "./routes/admin/categoriesRoutes.js";



//Configuration 
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
dotenv.config();
const app = express();
app.use(express.json());

const corsOptions = {
  origin:'http://localhost:5173', 
  credentials:true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],       
  optionSuccessStatus:200,
}
app.use(cors(corsOptions));

app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));

app.use(morgan("common"));

app.use(bodyParser.json({ limit: "30mb", extended: true }));
app.use(bodyParser.urlencoded({ limit: "30mb", extended: true }));

app.use(cookieParser());

app.use("/api/admin/auth", authAdminRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin", categoryRoutes);


app.get("/", (req, res)=>{
    res.json("server is running");
});
// app.get("/getusers", verifyToken, async(req, res)=>{
//     console.log(req);
//     const all = await User.find();
//     res.json(all);
// })
// app.post("/createPost", createNewPost);
// app.post("/getUserPosts", getUserPosts);
// app.post("/updatePost", updatePost);
// app.get("/getAllPosts", getAllPosts);``

// app.use("/auth", authroutes);


// Server Setup
const PORT = process.env.PORT || 5000;

export default app;
