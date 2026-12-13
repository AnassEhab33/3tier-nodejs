const express = require("express");
const cors = require('cors');
const mongoose = require("mongoose");
const port = process.env.PORT || 3001;
const mongoUri = process.env.MONGO_URI || "mongodb://mongo:27017/todos";
const routes = require("./routes");

main().catch((err) => console.log(err));

async function main() {
  await mongoose.connect(mongoUri, {
    useUnifiedTopology: true,
    useNewUrlParser: true,
  });
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use("/api", routes);

  app.listen(port, () => {
    console.log(`Server is listening on port: ${port}`);
  });
}
