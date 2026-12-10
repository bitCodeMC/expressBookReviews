const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req,res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }
    if (!isValid(username)) {
        return res.status(400).json({ message: "Username already exists" });
    }
    users.push({ username, password });
    return res.status(201).json({ message: "User created successfully" });
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {

    res.send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
    if(books[req.params.isbn]){
        res.send(JSON.stringify(books[req.params.isbn]));
    }
    else{
        res.status(404).json({message: "No book found"})
    }
 });
  
// Get book details based on author
public_users.get('/author/:author',function (req, res) {
   //Get keys of books object
    const bookKeys = Object.keys(books);
    let matchedBooks = [];
    bookKeys.forEach((key) => {
        if(books[key].author.toLowerCase() === req.params.author.toLowerCase()){
            matchedBooks.push(books[key]);
        }
    });
    res.send(JSON.stringify(matchedBooks));
});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
  const title = req.params.title;
  const filteredBooks = Object.values(books).filter(book => book.title.toLowerCase() === title.toLowerCase());
  res.send(JSON.stringify(filteredBooks));
});

public_users.get('/review/:isbn',function (req, res) {
  if(books[req.params.isbn]){
    res.send(JSON.stringify(books[req.params.isbn].reviews));
  }
  else{
    res.status(404).json({message: "No reviews found for this book"});
  }
});
public_users.get('/async/',function (req, res) {   
    let bookList = new Promise((resolve, reject) => {
        setTimeout(() => {
            resolve(books);
        }, 1000);
    });
    bookList.then((data) => {
        res.send(JSON.stringify(data, null, 4));
    }).catch((err) => {
        res.status(500).json({message: "Error fetching book list"});
    });
});
public_users.get('/async/isbn/:isbn',function (req, res) {
    let bookDetails = new Promise((resolve, reject) => {
        setTimeout(() => {
            if(books[req.params.isbn]){
                resolve(books[req.params.isbn]);
            }
            else{
                reject("No book found");
            }   
        }, 1000);
    });
    bookDetails.then((data) => {
        res.send(JSON.stringify(data));
    }).catch((err) => {
        res.status(404).json({message: err});
    });
});
public_users.get('/async/author/:author',function (req, res) {
    let bookDetails = new Promise((resolve, reject) => {
        setTimeout(() => {
            const bookKeys = Object.keys(books);
            let matchedBooks = [];
            bookKeys.forEach((key) => {
                if(books[key].author.toLowerCase() === req.params.author.toLowerCase()){
                    matchedBooks.push(books[key]);
                }
            });
            if(matchedBooks.length > 0){
                resolve(matchedBooks);
            }
            else{
                reject("No books found for this author");
            }
        }, 1000);
    });
    bookDetails.then((data) => {
        res.send(JSON.stringify(data));
    }).catch((err) => {
        res.status(404).json({message: err});
    });
});
public_users.get('/async/title/:title',function (req, res) {
    let bookDetails = new Promise((resolve, reject) => {
        setTimeout(() => {
            const title = req.params.title;
            const filteredBooks = Object.values(books).filter(book => book.title.toLowerCase() === title.toLowerCase());
            if(filteredBooks.length > 0){
                resolve(filteredBooks);
            }
            else{
                reject("No books found for this title");
            }
        }, 1000);
    });
    bookDetails.then((data) => {
        res.send(JSON.stringify(data));
    }).catch((err) => {
        res.status(404).json({message: err});
    });
}); 
module.exports.general = public_users;
