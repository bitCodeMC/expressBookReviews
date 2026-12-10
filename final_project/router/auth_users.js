const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
 return !(users.some(user => user.username === username));
}

const authenticatedUser = (username,password)=>{ //returns boolean
    return (users.some(user => user.username === username&& user.password === password)) 
}

//only registered users can login
regd_users.post("/login", (req,res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }
    if (authenticatedUser(username, password)) {
      const token = jwt.sign({ username }, 'secret_key', { expiresIn: '1h' });
      req.session.authorization = { token , username };

      return res.status(200).json({ message: "Login successful", token });
    }
    return res.status(401).json({ message: "Invalid username or password" });
  });

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    const username = req.session.authorization ? req.session.authorization.username : null;
     const isbn = req.params.isbn;
     const review = req.body.review;
     if(!username){
        
         return res.status(404).json({message: "Not logged in"});
     }
     if(books[isbn]){
          if(!review){
             return res.status(400).json({message: "Review is required"});
         }
         books[isbn].reviews[username] = review;
         return res.status(200).json({message: "Review added/updated successfully"});
     }
     return res.status(404).json({message: "Book not found"});
 });
 regd_users.delete("/auth/review/:isbn", (req, res) => {
    const username = req.session.authorization ? req.session.authorization.username : null;
    const isbn = req.params.isbn;
    if(!username){
        return res.status(404).json({message: "Not logged in"});
    }
    if(books[isbn]){
        if(books[isbn].reviews[username]){
            delete books[isbn].reviews[username];
            return res.status(200).json({message: "Review deleted successfully"});
        }
        return res.status(404).json({message: "Review not found"});
    }
    return res.status(404).json({message: "Book not found"});
});
module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
