import express from "express"
import fetch from "node-fetch"
import cors from "cors"

const app = express()

app.use(cors())

const SHOP = process.env.SHOPIFY_STORE
const TOKEN = process.env.SHOPIFY_TOKEN

async function getAllProducts(){

let products=[]
let url=`https://${SHOP}/admin/api/2024-01/products.json?limit=250`

while(url){

const res = await fetch(url,{
headers:{
"X-Shopify-Access-Token":TOKEN,
"Content-Type":"application/json"
}
})

const data = await res.json()

products = products.concat(data.products)

const link = res.headers.get("link")

if(link && link.includes('rel="next"')){
url = link.match(/<([^>]+)>; rel="next"/)[1]
}else{
url = null
}

}

return products

}

app.get("/catalog", async(req,res)=>{

try{

const products = await getAllProducts()

const simplified = products.map(p=>({

title:p.title,
vendor:p.vendor,
description:p.body_html,
handle:p.handle,
price:p.variants[0].price,
image:p.images.length?p.images[0].src:""

}))

res.json({
total:simplified.length,
products:simplified
})

}catch(e){

res.status(500).json({error:e.message})

}

})

app.listen(3000,()=>{
console.log("Asesor técnico activo")
})
