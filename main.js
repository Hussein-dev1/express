const express = require("express");
const fs = require("node:fs");

const app = express();

app.use(express.json());

app.use((req, res, next) => {
    try {
        req.users = JSON.parse(
            fs.readFileSync("./users.json", "utf8")
        );

        next();
    } catch (error) {
        res.status(500).json({
            message: "Error reading users file",
            error: error.message
        });
    }
});

function writeUsers(users) {
    fs.writeFileSync(
        "./users.json",
        JSON.stringify(users, null, 2)
    );
}



app.post("/user", (req, res) => {

    const { name, age, email } = req.body;

    const emailExists = req.users.find(
        user => user.email === email
    );

    if (emailExists) {
        return res.status(409).json({
            message: "Email already exists"
        });
    }

    const newUser = {
        id: Date.now().toString(),
        name,
        age,
        email
    };

    req.users.push(newUser);

    writeUsers(req.users);

    res.status(201).json({
        message: "User added successfully",
        user: newUser
    });

});


app.patch("/user/:id", (req, res) => {

    const { id } = req.params;
    const { name, age, email } = req.body;

    const user = req.users.find(
        user => user.id === id
    );

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    if (
        email !== undefined &&
        req.users.some(u => u.email === email && u.id !== id)
    ) {
        return res.status(409).json({
            message: "Email already exists"
        });
    }

    if (name !== undefined) user.name = name;
    if (age !== undefined) user.age = age;
    if (email !== undefined) user.email = email;

    writeUsers(req.users);

    res.status(200).json({
        message: "User updated successfully",
        user
    });

});


app.delete("/user/:id", (req, res) => {

    const { id } = req.params;

    const userIndex = req.users.findIndex(
        user => user.id === id
    );

    if (userIndex === -1) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    const deletedUser = req.users.splice(userIndex, 1);

    writeUsers(req.users);

    res.status(200).json({
        message: "User deleted successfully",
        user: deletedUser[0]
    });

});



app.get("/user/getByName", (req, res) => {

    const { name } = req.query;

    if (!name) {
        return res.status(400).json({
            message: "Please provide a name"
        });
    }

    const user = req.users.find(
        user => user.name.toLowerCase() === name.toLowerCase()
    );

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.status(200).json({
        user
    });

});


app.get("/user", (req, res) => {

    res.status(200).json({
        count: req.users.length,
        users: req.users
    });

});


app.get("/user/filter", (req, res) => {

    const minAge = Number(req.query.minAge);

    if (
        req.query.minAge === undefined ||
        req.query.minAge.trim() === "" ||
        !Number.isFinite(minAge) ||
        minAge < 0
    ) {
        return res.status(400).json({
            message: "Please provide a valid minimum age"
        });
    }

    const filteredUsers = req.users.filter(
        user => user.age >= minAge
    );

    res.status(200).json({
        count: filteredUsers.length,
        users: filteredUsers
    });

});

app.get("/user/:id", (req, res) => {

    const { id } = req.params;

    const user = req.users.find(
        user => user.id === id
    );

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.status(200).json({
        user
    });

});


app.listen(3000, () => {
    console.log("Server is running on port 3000");
});
