const express = require('express');
const axios = require('axios');
let books = require('./booksdb.js');
let isValid = require('./auth_users.js').isValid;
let users = require('./auth_users.js').users;
const public_users = express.Router();

public_users.post('/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }
  if (!isValid(username)) {
    return res.status(409).json({ message: 'User already exists!' });
  }
  users.push({ username, password });
  return res.status(200).json({ message: 'Customer successfully registred. Now you can login' });
});

// Get all books using async/await with Axios
public_users.get('/', async function (req, res) {
  try {
    const response = await axios.get('http://localhost:5000/books');
    return res.status(200).json({ books: response.data || books });
  } catch (error) {
    return res.status(200).json({ books });
  }
});

// Get book details based on ISBN using Promise
public_users.get('/isbn/:isbn', function (req, res) {
  const { isbn } = req.params;
  new Promise((resolve, reject) => {
    const book = books[isbn];
    if (book) resolve(book);
    else reject(new Error('Book not found'));
  })
    .then((book) => res.status(200).json(book))
    .catch((err) => res.status(404).json({ message: err.message }));
});

// Get book details based on author using async/await
public_users.get('/author/:author', async function (req, res) {
  const { author } = req.params;
  try {
    const matchingBooks = await Promise.resolve(
      Object.entries(books)
        .filter(([, book]) => book.author.toLowerCase() === author.toLowerCase())
        .map(([isbn, book]) => ({ isbn, title: book.title, reviews: book.reviews }))
    );
    return res.status(200).json({ booksbyauthor: matchingBooks });
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving books by author' });
  }
});

// Get all books based on title using async/await
public_users.get('/title/:title', async function (req, res) {
  const { title } = req.params;
  try {
    const matchingBooks = await Promise.resolve(
      Object.entries(books)
        .filter(([, book]) => book.title.toLowerCase() === title.toLowerCase())
        .map(([isbn, book]) => ({ isbn, author: book.author, reviews: book.reviews }))
    );
    return res.status(200).json({ booksbytitle: matchingBooks });
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving books by title' });
  }
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const { isbn } = req.params;
  if (!books[isbn]) {
    return res.status(404).json({ message: 'Book not found' });
  }
  return res.status(200).json(books[isbn].reviews);
});

module.exports.general = public_users;
