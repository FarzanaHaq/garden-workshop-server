const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.qqauk5y.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const myDB = client.db("gardenDB");
    const gardenCollection = myDB.collection("garden");
    const profileCollection = myDB.collection("profile");

    app.get("/garden", async (req, res) => {
      const result = await gardenCollection.find().toArray();
      res.send(result);
    });

    app.get("/profile", async (req, res) => {
      const result = await profileCollection.find().toArray();
      res.send(result);
    });

    app.get("/mygarden", async (req, res) => {
      const email = req.query.email;
      query = { email: email };
      const result = await gardenCollection.find(query).toArray();
      res.send(result);
    });

    app.get("/garden/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await gardenCollection.findOne(query);
      res.send(result);
    });

    app.post("/garden", async (req, res) => {
      const body = req.body;
      console.log(body);
      const result = await gardenCollection.insertOne(body);
      res.send(result);
    });

    app.delete("/garden/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await gardenCollection.deleteOne(query);
      res.send(result);
    });

    app.put("/garden/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const options = { upsert: true };
      const updatedGarden = req.body;
      const updatedDoc = {
        $set: updatedGarden,
      };

      const result = await gardenCollection.updateOne(
        query,
        updatedDoc,
        options
      );
      res.send(result);
    });

    app.patch("/garden/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const updateDoc = {
        $inc: { totalLiked: 1 },
      };

      const result = await gardenCollection.updateOne(query, updateDoc);
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    //await client.close();
  }
}
run().catch(console.dir);
