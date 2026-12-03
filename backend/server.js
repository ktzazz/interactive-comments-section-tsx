const bcrypt = require("bcryptjs"); // for the user's password

const express = require("express");
const fs = require("node:fs");
const path = require("node:path");
const multer = require("multer"); // to upload files from user device

// security
const cors = require("cors");
const { error } = require("node:console");
require("dotenv").config();

// --watch
const app = express();
//config. to save the imgs in the "uploads" folder
const upload = multer({ dest: "uploads/" });
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors()); // verifies if the order comes from an allowed domain
app.use(express.json()); // allows the server to understand json
app.use("/uploads", express.static(path.join(__dirname, "uploads"))); // the first parameter is how the web will ask for the file and the second is where the file is physically located on the server

// route for server check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Server is up and running" });
});

// route to get all the comments
app.get("/api/comments", (req, res) => {
  // __dirname is a global Node variable. Means: the exact location of server.js and with path.join we join the actual route with "data.json" so we can have the perfect file route
  const dataPath = path.join(__dirname, "data.json");

  // read the file, the format in which it'll be read is utf8, plain text.
  // when it finishes returns two values: an error (err) if something went wrong or the clean data
  fs.readFile(dataPath, "utf8", (err, data) => {
    if (err) {
      // if something went wrong throw a 500 error means something crash in the server
      console.error("Error reading data file:", err);
      return res.status(500).json({ error: "Could not load data" });
    }

    // when node reads the data.json file it's a big string
    // json.parse(data) converts the text of the file to an object JSON
    // res.json takes that object and sends it back to the user's nav
    res.json(JSON.parse(data));
  });
});

// route to create a new comment
app.post("/api/comments", (req, res) => {
  const dataPath = path.join(__dirname, "data.json");
  const { content, username, avatar } = req.body; // req.body contains the new comment from the user

  // read the existing file so we don't overwrite anything
  fs.readFile(dataPath, "utf8", (err, data) => {
    if (err) {
      console.error("Error loading the comment:", err);
      return res.status(500).json({ error: "Could not load data" });
    }

    // so push() can be used
    const currentData = JSON.parse(data);

    const newComment = {
      // assign its own ID to the comment
      id: Date.now().toString(),
      content: content.trim(),
      createdAt: new Date().toISOString(),
      score: 0, //counter on 0
      votedBy: {}, //object for registration of votes
      username: username,
      avatar: avatar || "/images/avatars/image-default.png",
      replies: [],
    };

    // add the new comment on the existing data
    currentData.comments.push(newComment);

    // save the new data in the main database
    fs.writeFile(dataPath, JSON.stringify(currentData, null, 2), (writeErr) => {
      // stringfy to make it look pretty on the file
      if (writeErr) {
        console.error("Error saving the comment:", writeErr);
        return res.status(500).json({ error: "Could not save the comment" });
      }

      // send the new comment back to the user
      res.status(201).json(newComment);
    });
  });
});

// route to delete a comment
// :id means "a variable number will appear here, receive it and save it"
app.delete("/api/comments/:id", (req, res) => {
  const dataPath = path.join(__dirname, "data.json");
  const commentId = req.params.id; // req.params.id contains the id of the comment to delete

  fs.readFile(dataPath, "utf-8", (err, data) => {
    if (err) {
      console.error("Error loading the comment:", err);
      return res.status(500).json({ error: "Could not load data" });
    }

    const currentData = JSON.parse(data);

    // filter the array so we stay with the ones that WON'T be erased
    // the IDs in json are numbers and the URL sends them as text so we have to use Number()
    const initialCount = currentData.comments.length;
    currentData.comments = currentData.comments.filter(
      (comment) => comment.id !== Number(commentId),
    );

    // if the comment isn't found the list will have the same length as before
    if (currentData.comments.length === initialCount) {
      return res.status(404).json({ error: "Comment not found" });
    }

    // save the new list in the file
    fs.writeFile(dataPath, JSON.stringify(currentData, null, 2), (writeErr) => {
      if (writeErr) {
        console.error("Error writing the not deleted comments:", writeErr);
        return res.status(500).json({ error: "Could not update data base" });
      }

      // send a success message (Status 200)
      res.json({ success: true, message: "Comment deleted successfully" });
    });
  });
});

// route to update a comment's content
// :id tells Express which specific comment we want to edit
app.put("/api/comments/:id", (req, res) => {
  const dataPath = path.join(__dirname, "data.json");
  const commentId = req.params.id;
  const { content } = req.body; // we get the new text from the frontend

  fs.readFile(dataPath, "utf-8", (err, data) => {
    if (err) {
      console.error("Error loading data:", err);
      return res.status(500).json({ error: "Could not load data" });
    }

    const currentData = JSON.parse(data);

    // find the comment inside the array using its ID
    const commentToUpdate = currentData.comments.find(
      (comment) => comment.id === Number(commentId),
    );

    // if the comment doesn't exist, send a 404 error
    if (!commentToUpdate) {
      return res.status(404).json({ error: "Comment not found" });
    }

    // update only the content text
    commentToUpdate.content = content;

    // save the changes back into the json file
    fs.writeFile(dataPath, JSON.stringify(currentData, null, 2), (writeErr) => {
      if (writeErr) {
        console.error("Error saving updated comment:", writeErr);
        return res.status(500).json({ error: "Could not update comment" });
      }

      // send back the updated comment
      res.json(commentToUpdate);
    });
  });
});

//vote for comments
app.post("/api/comments/:id/vote", (req, res) => {
  const dataPath = path.join(__dirname, "data.json");
  const { id } = req.params;
  const { username, voteType } = req.body; //voteType: up or down. The username is so the user won't repeat votes

  // username : null or undefined = error
  // if voteType is NOT "up" or "down" = error
  if (!username || !["up", "down"].includes(voteType)) {
    // avoids to save anonymous votes or invalid values on "score" and "votedBy"
    return res.status(400).json({ error: "Invalid payload" }); //voteType is a string that's gonna save "up" or "down" and then interact with the logic of the score part
  }

  fs.readFile(dataPath, "utf-8", (err, data) => {
    if (err) {
      console.error("Error loading data:", err);
      return res.status(500).json({ error: "Could not load data" });
    }

    const voteData = JSON.parse(data);

    //look for the comment with the id on main comments
    let comment = voteData.comments.find((comm) => comm.id === id);

    if (!comment) {
      //if there are nesting comments (replies)
      for (const comm of voteData.comments) {
        // comm = temp. box that's gonna change it's value (comment) on every lap
        if (comm.replies) {
          // voteData.comments is the full array of comments so we enter on the replies section
          const reply = comm.replies.find((rep) => rep.id === id);
          if (reply) {
            comment = reply;
            break;
          }
        }
      }
    }

    if (!comment) {
      //if the comment was deleted
      return res.status(404).json({ error: "Comment not found" });
    }

    const previousVote = comment.votedBy[username]; //up, down or undefined

    //points logic
    if (previousVote === voteType) {
      //press the same button = cancel the vote. VoteType = "up" ? no then "down" was pressed
      comment.score += voteType === "up" ? -1 : 1;
      delete comment.votedBy[username];
    } else if (!previousVote) {
      //first vote of the user so the username wasn't on the comment list, so the value is undefined = false
      comment.score += voteType === "up" ? 1 : -1;
      comment.votedBy[username] = voteType;
    } else {
      //previousVote !== voteType
      //changes from up to down or vice versa
      comment.score += voteType === "up" ? 2 : -2;
      comment.votedBy[username] = voteType;
    }

    fs.writeFile(dataPath, JSON.stringify(voteData, null, 2), (writeErr) => {
      if (writeErr) {
        console.error("Error saving the vote:", writeErr);
        return res.status(500).json({ error: "Could not save the vote" });
      }

      return res.json({
        success: true,
        score: comment.score,
        userVote: comment.votedBy[username] || null,
      });
    });
  });
});

// endpoint to reply to a comment
app.post("/api/comments/:id/replies", (req, res) => {
  const dataPath = path.join(__dirname, "data.json");
  const { id } = req.params;
  const { content, username, avatar, replyingTo } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: "Reply is required" });
  }

  fs.readFile(dataPath, "utf-8", (err, data) => {
    if (err) {
      console.error("Error loading the comment:", err);
      return res.status(500).json({ error: "Could not load data" });
    }

    const currentData = JSON.parse(data);

    const parentComment = currentData.comments.find((comment) => comment.id === id);
    if (!parentComment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    //in case an old comment don't have replies[]
    if (!Array.isArray(parentComment.replies)) {
      parentComment.replies = [];
    }

    const newReply = {
      // assign its own ID to the comment
      id: Date.now().toString(),
      content: content.trim(),
      createdAt: new Date().toISOString(),
      score: 0, //counter on 0
      votedBy: {}, //object for registration of votes
      username: username,
      avatar: avatar || "/images/avatars/image-default.png",
      replyingTo,
    };

    parentComment.replies.push(newReply);

    fs.writeFile(dataPath, JSON.stringify(currentData, null, 2), (writeErr) => {
      if (writeErr) {
        console.error("Error saving the reply:", writeErr);
        return res.status(500).json({ error: "Could not save reply" });
      }

      res.status(201).json({ parentId: parentComment.id, reply: newReply });
    });
  });
});

// endpoint to register a new user
// upload.single("avatar")  as middleware
// we have to use "avatar" now on the frontend so it can connect
// async is because the "bcrypt.hash" for the password is asynchronous we don't want the page to freeze while is loading
app.post("/api/users/register", upload.single("avatar"), async (req, res) => {
  const dataPath = path.join(__dirname, "data.json");
  const { username, password } = req.body; // we get the username and password from the frontend. Destructuring req.body.username

  // check if the username is provided
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password is required" });
  }

  const hashedPassword = await bcrypt.hash(password, 10); //security lvl 10

  fs.readFile(dataPath, "utf-8", (err, data) => {
    if (err) {
      console.error("Error loading data:", err);
      return res.status(500).json({ error: "Could not load data" });
    }

    const currentData = JSON.parse(data);

    // check that users array exists on json file
    if (!currentData.users) {
      currentData.users = [];
    }

    // check if the username already exists
    const userExists = currentData.users.some(
      (user) => user.username.toLowerCase() === username.toLowerCase(),
    );
    if (userExists) {
      return res.status(400).json({ error: "Username already exists" });
    }

    //if the user upload a picture, Multer'll save it on req.file
    //if exists, the temporal route will be used (req.file.path), if not, the default.
    const avatarPath = req.file
      ? `/${req.file.path}`.replace(/\\/g, "/")
      : "/images/avatars/image-default.png";

    const newUser = {
      id: Date.now(), // assign an ID to the new user
      username: username,
      password: hashedPassword, //save the encrypted password
      avatar: avatarPath,
    };

    // add the new user to the users array
    currentData.users.push(newUser);

    // rewrite the json file with the new data
    fs.writeFile(dataPath, JSON.stringify(currentData, null, 2), (writeErr) => {
      if (writeErr) {
        console.error("Error saving new user:", writeErr);
        return res.status(500).json({ error: "Could not save new user" });
      }

      //  user created successfully. Send back the new user
      res.status(201).json(newUser);
    });
  });
});

// endpoint to get the current user
app.get("/api/users/current", (req, res) => {
  const dataPath = path.join(__dirname, "data.json");

  fs.readFile(dataPath, "utf-8", (err, data) => {
    if (err) {
      console.error("Error loading data:", err);
      return res.status(500).json({ error: "Could not load data" });
    }

    const currentData = JSON.parse(data);

    // send the current user whether is the user name or null
    res.status(200).json({ user: currentData.currentUser });
  });
});

// endpoint to login a user
app.post("/api/users/login", async (req, res) => {
  const dataPath = path.join(__dirname, "data.json");
  const { username, password } = req.body; // we get the username from the frontend

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }

  fs.readFile(dataPath, "utf-8", async (err, data) => {
    if (err) {
      console.error("Error loading data:", err);
      return res.status(500).json({ error: "Could not load data" });
    }

    try {
      const currentData = JSON.parse(data);

      // check if the username already exists on our global list
      const foundUser = currentData.users.find(
        (user) => user.username.toLowerCase() === username.toLowerCase(),
      );

      if (!foundUser) {
        return res.status(404).json({ error: "User not found. Invalid credential" });
      }

      const isMatch = await bcrypt.compare(password, foundUser.password);
      if (!isMatch) {
        return res.status(400).json({ error: "Invalid password" });
      }

      const userResponse = {
        id: foundUser.id,
        username: foundUser.username,
        avatar: foundUser.avatar,
      };

      // reeplace the "null" on currentUser for the real user
      currentData.currentUser = userResponse;

      // rewrite the json file with the new data
      fs.writeFile(dataPath, JSON.stringify(currentData, null, 2), (writeErr) => {
        if (writeErr) {
          console.error("Error saving new user:", writeErr);
          return res.status(500).json({ error: "Could not login user" });
        }

        //  user logged successfully. Send back logged user
        res.status(200).json({ message: "User logged in successfully", user: userResponse });
      });
    } catch (error) {
      res.status(500).json({ error: "Error veryfing password" });
    }
  });
});

// endpoint to logout a user
app.post("/api/users/logout", (req, res) => {
  const dataPath = path.join(__dirname, "data.json");

  fs.readFile(dataPath, "utf-8", (err, data) => {
    if (err) {
      console.error("Error loading data:", err);
      return res.status(500).json({ error: "Could not load data" });
    }

    const currentData = JSON.parse(data);

    // reeplace the "null" on currentUser for null
    currentData.currentUser = null;

    fs.writeFile(dataPath, JSON.stringify(currentData, null, 2), (writeErr) => {
      if (writeErr) {
        console.error("Error saving new user:", writeErr);
        return res.status(500).json({ error: "Could not logout user" });
      }

      res.status(200).json({ message: "User logged out successfully. Goodbye!" });
    });
  });
});

// server launch
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
