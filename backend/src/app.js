import express from 'express';
import fs from 'fs';
import { Pool } from 'pg';
import bcrypt from 'bcrypt';


const app = express();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//THE GETS
//index.html
app.get("/", (req, res) => {
    var index=fs.readFileSync("../frontend/public/index.html", "utf8");

    res.status(200).type("text/html").send(index);

    console.log('['+new Date().toISOString()+']',"SENT index.html to", req.socket.remoteAddress.replace('::ffff:', ''));
});

//app.js
app.get("/app.js", (req, res) => {
    var javascript = fs.readFileSync("../frontend/public/app.js", "utf8");

    res.status(200).type("application/javascript").send(javascript);

    console.log('['+new Date().toISOString()+']',"SENT app.js to", req.socket.remoteAddress.replace('::ffff:', ''));
});

//styles.css
app.get("/styles.css", (req, res) => {
    var stylesheet = fs.readFileSync("../frontend/public/styles.css", "utf8");

    res.status(200).type("text/css").send(stylesheet);

    console.log('['+new Date().toISOString()+']',"SENT styles.css to", req.socket.remoteAddress.replace('::ffff:', ''));
});

//Send Products
app.get("/products", async (req,res)=>{
    var result=await pool.query("SELECT * FROM products");
    
    if(result.rows.length===0)
        return res.status(401).json({error:"No Products Registered!"});


    res.status(200).json(result.rows);

    console.log('['+new Date().toISOString()+']',"SENT products to", req.socket.remoteAddress.replace('::ffff:', ''));
});

//Send Users
app.get("/users", async (req,res)=>{
    var result=await pool.query("SELECT id, name, role, active FROM users");
    
    if(result.rows.length===0)
        return res.status(401).json({error:"No Users Registered!"});


    res.status(200).json(result.rows);

    console.log('['+new Date().toISOString()+']',"SENT users to", req.socket.remoteAddress.replace('::ffff:', ''));
});

//Send sales of session
app.get("/sales", async (req,res)=>{
    var result_sales=await pool.query(`SELECT 
        sales.id,
        sales.total_price,
        sales.payment_method,
        sales.timestamp,
        sale_items.quantity,
        sale_items.subtotal,
        products.name
        FROM sales 
        JOIN sale_items ON sales.id=sale_items.sale_id
        JOIN products ON sale_items.product_id=products.id
        WHERE sales.session_id=$1`,[
        req.query.session_id
    ]);
    
    if(result_sales.rows.length===0)
        return res.status(401).json({error:"No Sales Registered"});

    var sales=result_sales.rows;

    res.status(200).json(sales);

    console.log('['+new Date().toISOString()+']',"SENT sales to", req.socket.remoteAddress.replace('::ffff:', ''));
})

//SEND session history of user
app.get("/sessionHistory", async (req,res)=>{
    var result=await pool.query("SELECT * FROM sessions WHERE user_id=$1",[
        req.query.user_id
    ]);
    
    if(result.rows.length===0)
        return res.status(401).json({error:"User Doesn't Exist!"});


    res.status(200).json(result.rows);

    console.log('['+new Date().toISOString()+']',"SENT sessions to", req.socket.remoteAddress.replace('::ffff:', ''));
})

//THE POSTS
//LOGIN SYSTEM
app.post("/login", async (req, res) => {

    //TODO: implement hash in password for information security
    var result = await pool.query("SELECT * FROM users WHERE username=$1 AND password_hash=$2", [
        req.body.username,
        req.body.password
    ]);

    if (result.rows.length === 0)
        return res.status(401).json({error:"Invalid username or password!"});
    
    if (!result.rows[0].active)
        return res.status(401).json({error:"User no longer active!"});
    
    var user = result.rows[0];

    result = await pool.query("SELECT * FROM sessions WHERE user_id=$1 AND is_closed=FALSE",[
        user.id
    ]);

    var balance=0;

    //Send if last session is not closed yet
    if(result.rows.length > 0){
        var last_index=result.rows.length-1;

         var session = result.rows[last_index];

        balance=session.closing_balance;
    }
    else{
        result = await pool.query("INSERT INTO sessions (user_id) VALUES ($1) RETURNING *",[user.id])

        var session = result.rows[0];
    }

    res.status(200).json({
        user: {
            name: user.name,
            username: user.username,
            role: user.role
        },
        session: {
            id:session.id,
            opened_at:session.opened_at,
            closing_balance:balance
        }
    });

    console.log('['+new Date().toISOString()+']',"OPENED session id:",session.id,"for", req.socket.remoteAddress.replace('::ffff:', ''));
});

//Close Session
app.post("/close", async (req,res)=>{
    var result=await pool.query("UPDATE sessions SET is_closed = TRUE, closing_balance = $1, closed_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *",[req.body.balance,req.body.session_id]);
    
    if(result.rows.length===0)
        return res.status(401).json({error:"Session doesn't exist!"});

    var session = result.rows[0];

    res.status(200).json(session);

    console.log('['+new Date().toISOString()+']',"CLOSED session id:",session.id,"for", req.socket.remoteAddress.replace('::ffff:', ''));
});

//ADD stock
app.patch("/addStock", async (req,res)=>{
    var result=await pool.query("UPDATE products SET stock = stock + $2 WHERE id=$1 RETURNING *",[req.body.id,req.body.quantity]);

    if(result.rows.length===0)
        return res.status(401).json({error:"Product doesn't exist!"});

    var product = result.rows[0];

    res.status(200).json(product);

    console.log('['+new Date().toISOString()+']',"UPDATE STOCK product id:",product.id,"for", req.socket.remoteAddress.replace('::ffff:', ''));
});

//Switch user Active/Inactive
app.patch("/setActiveInactive", async (req,res)=>{
    var result=await pool.query("UPDATE users SET active = $2 WHERE id=$1 RETURNING *",[
        req.body.user_id,
        req.body.active
    ]);

    if(result.rows.length===0)
        return res.status(401).json({error:"Product doesn't exist!"});

    var user = result.rows[0];

    res.status(200).json(user);

    console.log('['+new Date().toISOString()+']',"UPDATE ACTIVE user id:",req.body.user_id,"for", req.socket.remoteAddress.replace('::ffff:', ''));

})

//ADD New Product
app.post("/addProduct", async (req,res)=>{
    var result=await pool.query(
        "INSERT INTO products (name,barcode,price,stock) VALUES ($1,$2,$3,$4) RETURNING *",[
        req.body.name,
        req.body.barcode,
        req.body.price,
        req.body.stock
    ]);
    
    if(result.rows.length===0)
        return res.status(401).json({error:"Failed to Add Product!"});

    var product = result.rows[0];

    res.status(201).json(product);

    console.log('['+new Date().toISOString()+']',"ADD product id:",product.id,"for", req.socket.remoteAddress.replace('::ffff:', ''));
});

//UPDATE Product
app.put("/updateProduct", async (req,res)=>{ 
    var result=await pool.query(
        "UPDATE products SET name=$2,barcode=$3,price=$4 WHERE id=$1 RETURNING *",[
        req.body.id,
        req.body.name,
        req.body.barcode,
        req.body.price
    ]);
    
    if(result.rows.length===0)
        return res.status(401).json({error:"Product doesn't exist!"});

    var product = result.rows[0];

    res.status(200).json(product);

    console.log('['+new Date().toISOString()+']',"UPDATE product id:",product.id,"for", req.socket.remoteAddress.replace('::ffff:', ''));
});

//ADD Sale
app.post("/addSale", async (req,res)=>{
    var client = await pool.connect();

    var total=0;

    try{
        await client.query("BEGIN");

        //ADD sale placeholder
        var result_sale = await pool.query(
            "INSERT INTO sales (session_id,payment_method,total_price) VALUES ($1,$2,$3) RETURNING *",[
            req.body.session_id,
            req.body.payment_method,
            0
        ]);

        if(result_sale.rows.length===0)
            return res.status(401).json({error:"Failed to Add sale!"});

        var sale = result_sale.rows[0];

        //Update Products stocks
        for(var i=0;i<req.body.products.length;i++){
            var result_products=await client.query(
                "UPDATE products SET stock=stock-$1 WHERE id=$2 AND stock>=$1 RETURNING *",[
                    req.body.products[i].quantity,
                    req.body.products[i].id
                ]
            );
            
            if(result_products.rows.length===0){
                throw new Error("Not Enough Stock!");
            }

            var product=result_products.rows[0];

            var subtotal=Number(product.price)*req.body.products[i].quantity;
            total+=subtotal;

            var result_sales=await client.query(
                "INSERT INTO sale_items (sale_id, product_id, quantity, subtotal) VALUES ($1,$2,$3,$4) RETURNING *",[
                sale.id,
                req.body.products[i].id,
                req.body.products[i].quantity,
                subtotal
            ]);

            if(result_sales.rows.length===0){
                throw new Error("Failed to add Sale!");
            }

            var item=result_sales.rows[0];

            console.log('['+new Date().toISOString()+']',"ADD sale_item id:",item.id,"for", req.socket.remoteAddress.replace('::ffff:', ''));
        }

        result_sale=await client.query(
            "UPDATE sales SET total_price=$1 WHERE id=$2 RETURNING *",[
            total,
            sale.id
        ]);

        if(result_sale.rows.length===0){
            throw new Error("Failed to set Total!");
        }

        sale = result_sale.rows[0];

        //UPDATE sesssion balance
        var result_session=await pool.query("UPDATE sessions SET closing_balance=$1 WHERE id=$2 RETURNING closing_balance",[
            sale.total_price,
            req.body.session_id,
        ]);

        if(result_session.rows.length===0){
            throw new Error("Failed to Update session balance!");
        }
        
        var balance=result_session.rows[0];

        await client.query("COMMIT");

        res.status(201).json(balance);

        console.log('['+new Date().toISOString()+']',"ADD sale id:",sale.id,"for", req.socket.remoteAddress.replace('::ffff:', ''));
    }
    catch (err){
        await client.query("ROLLBACK");
        return res.status(401).json({error:err.message});
    }
    finally{
        client.release();
    }
});
export default app;