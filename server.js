const express = require('express')
const mongoose = require('mongoose')
const connectDB = require('./config/db')
const morgan = require('morgan')
const { default: helmet } = require('helmet')
require('dotenv').config()

const PORT  =  process.env.PORT || 5000

const app = express();

app.use(express.json())

app.use(morgan('dev'))
app.use(helmet())

app.use('/api/auth', require('./routes/auth'))
app.use('/api/events', require('./routes/events'))
app.use('/api/users', require('./routes/users'))

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Not Found",
    message: `Route ${req.originalUrl} not found`,
  });
});

connectDB()

app.listen(PORT,() => {
    console.log(`Server is running on port ${PORT}`)
})

