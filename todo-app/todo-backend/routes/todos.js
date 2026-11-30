const express = require('express')
const redis = require('../redis')
const { Todo } = require('../mongo')
const router = express.Router()

/* GET todos listing. */
router.get('/', async (_, res) => {
  const todos = await Todo.find({})
  res.send(todos)
})

/* POST todo to listing. */
router.post('/', async (req, res) => {
  const todo = await Todo.create({
    text: req.body.text,
    done: false,
  })
  if (todo) {
    const count = await redis.get('added_todos')
    let number
    if (count) {
      number = parseInt(count) + 1
    } else {
      number = 1
    }
    const result = await redis.set('added_todos', number)
    console.log(result)
    const count2 = await redis.get('added_todos')
    console.log('count2:', count2)
  }
  res.send(todo)
})

const singleRouter = express.Router()

const findByIdMiddleware = async (req, res, next) => {
  const { id } = req.params
  req.todo = await Todo.findById(id)
  if (!req.todo) return res.sendStatus(404)

  next()
}

/* DELETE todo. */
singleRouter.delete('/', async (req, res) => {
  await req.todo.deleteOne()
  res.sendStatus(200)
})

/* GET todo. */
singleRouter.get('/', async (req, res) => {
  res.send(req.todo)
})

/* PUT todo. */
singleRouter.put('/', async (req, res) => {
  req.todo.text = req.body.text
  req.todo.done = req.body.done
  const todo = await req.todo.save()
  res.send(todo)
})

router.use('/:id', findByIdMiddleware, singleRouter)

module.exports = router
