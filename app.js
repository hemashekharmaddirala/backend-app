const express=require('express')
const mongoose=require('mongoose')
const BrandName=require('./model')
const app=express()
app.use(express.json())
const  PORT=5000
mongoose.connect('mongodb+srv://Maddirala:abcd123@cluster0.bvk8aa0.mongodb.net/Maddirala')
.then(()=>{
  console.log('mongo db connected succesfully')
})
.catch((err)=>{
  console.log(err)
})
app.post('/name',async(req,res)=>{
  try{
  const name=req.body
  const newData=new BrandName(name)
  await newData.save()
  return res.json(await BrandName.find())
  }
  catch(err){
    res.status(200).send(err.message)
  }
})
app.get('/getnames',async(req,res)=>{
  try{
    const allData=await BrandName.find()
    return res.json(await BrandName.find())
  }
  catch(err){
    console.log(err.message)
  }
})
app.delete('/delete/:id',async(req,res)=>{
  try{
    await BrandName.findByIdAndDelete(req.params.id)
  return res.json(await BrandName.find())
  }
  catch(err){
    console.log(err.message)
  }
})
app.listen(PORT,()=>{
  console.log('server running')
})
