const express = require('express')
const redis = require('../redis')
const router = express.Router()

router.get('/', async (req, res) => {
  added_todos = await redis.get('added_todos')
  res.json({ added_todos })
})

module.exports = router
