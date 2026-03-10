var express = require('express');
var router = express.Router();
let productModel = require('../schemas/products')
let { ConvertTitleToSlug } = require('../utils/titleHandler')
let { checkLogin, checkRole } = require('../utils/authHandler')

//getall
router.get('/', async function (req, res, next) {
  // let queries = req.query;
  // let titleQ = queries.title ? queries.title : '';
  // let minPrice = queries.minPrice ? queries.minPrice : 0;
  // let maxPrice = queries.maxPrice ? queries.maxPrice : 1E6;
  // let page = queries.page ? queries.page : 1;
  // let limit = queries.limit ? queries.limit : 10;
  // console.log(queries);
  // let result = data.filter(
  //   function (e) {
  //     return (!e.isDeleted) && e.title.includes(titleQ) &&
  //       e.price >= minPrice && e.price <= maxPrice
  //   }
  // );
  // result = result.splice(limit * (page - 1), limit)
  // res.send(result);
  let products = await productModel.find({ isDeleted: false });
  res.send(products)
});
//get by ID
router.get('/:id', async function (req, res, next) {
  try {
    let result = await productModel.findOne({ _id: req.params.id, isDeleted: false });
    if (result) {
      res.send(result)
    } else {
      res.status(404).send({
        message: "id not found"
      })
    }
  } catch (error) {
    res.status(404).send({
      message: "id not found"
    })
  }
});


router.post('/', checkLogin, checkRole('admin', 'mod'), async function (req, res, next) {
  let newItem = new productModel({
    title: req.body.title,
    slug: ConvertTitleToSlug(req.body.title),
    price: req.body.price,
    description: req.body.description,
    category: req.body.category
  })
  await newItem.save()
  res.send(newItem);
  // let newObj = {
  //   id: (getMaxID(data) + 1) + '',
  //   title: req.body.title,
  //   slug: ConvertTitleToSlug(req.body.title),
  //   price: req.body.price,
  //   description: req.body.description,
  //   category: req.body.category,
  //   images: req.body.images,
  //   creationAt: new Date(Date.now()),
  //   updatedAt: new Date(Date.now())
  // }
  // data.push(newObj);
  // console.log(data);
  // res.send(newObj);
  // //console.log(g);

})
router.put('/:id', checkLogin, checkRole('admin', 'mod'), async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedData = { ...req.body };
    if (updatedData.title) {
      updatedData.slug = ConvertTitleToSlug(updatedData.title)
    }
    let updatedItem = await productModel.findOneAndUpdate(
      { _id: id, isDeleted: false }, updatedData, {
      new: true,
      runValidators: true
    }
    )
    if (!updatedItem) {
      return res.status(404).send({
        message: 'id not found'
      })
    }
    res.send(updatedItem)
  } catch (error) {
    res.status(400).send({
      message: error.message
    })
  }

})
router.delete('/:id', checkLogin, checkRole('admin'), async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await productModel.findOneAndUpdate(
      { _id: id, isDeleted: false }, {
      isDeleted: true
    }, {
      new: true
    }
    )
    if (!updatedItem) {
      return res.status(404).send({
        message: 'id not found'
      })
    }
    res.send(updatedItem)
  } catch (error) {
    res.status(400).send({
      message: error.message
    })
  }

})

module.exports = router;
