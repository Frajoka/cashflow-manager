//DOM Objects
//Login
const username_input=document.querySelector("input[name='username']");
const password_input=document.querySelector("input[name='password']");
const loading_div=document.querySelector("#loading-div");

//Sales & Products
const quantity_input=document.querySelector("#product-quantity");
const barcode_input=document.querySelector("#product-barcode");
const name_input=document.querySelector("#product-name");
const price_input=document.querySelector("#product-price");
const stock_input=document.querySelector("#product-stock");
const finish_sale_fs = document.querySelector("#finish-sale-fs");
const payment_method_select = document.querySelector("#payment-method");
const sales_history_div = document.querySelector("#sales-history-div");

const sales_history_ul = document.querySelector("#sales-history-ul");

//Cart
const cart_ul=document.querySelector("#cart-ul");
const cart_quantity_span=document.querySelector("#cart-quantity-span");
const cart_total_span=document.querySelector("#cart-total-span");

//Staff Manager
const staff_name_input=document.querySelector("#staff-name");
const staff_role_input=document.querySelector("#staff-role");
const staff_active_input=document.querySelector("#staff-active");
const active_span=document.querySelector("#active-or-inactive-span");
const session_history_div = document.querySelector("#session-history-div");
const session_history_ul=document.querySelector("#session-history-ul");

//Lists
const barcode_list=document.querySelector("#barcode-list");
const staff_list=document.querySelector("#staff-list");

//Global Variables
var user=null;
var session=null;
var products=null;
var users = null;
var sessions = null

var selected_product=null;
var selected_user=null;

var cart={
    quantity:0,
    total:0,
    products:[]
};

var sales=null;

//Show Current Time
var clockInterval = setInterval(()=>{document.querySelector("#time").textContent=new Date().toLocaleTimeString();},1000);

//======= THE METHODS =======

//Checks if already logged in
window.onload = () => {
    user = JSON.parse(sessionStorage.getItem('user'));
    session = JSON.parse(sessionStorage.getItem('session'));
    
    //Check if there is already an open session
    if(user && session)
        showDashboard();
    else
        showLogin();
}


//Default API request method
async function apiRequest(url,method='GET',body={}){
    
    if(!url) return null;

    loading_div.style.display="block";
    
    var options=null;
    
    if (method=="GET"){
        options={
            method:"GET",
            headers:{
                "accept":"application/json"
            }
        }
    }
    else{
        options={
            method:method,
            headers:{
                "accept":"application/json",
                "content-type":"application/json"
            },
            body:JSON.stringify(body)
        }
    }

    var response = await fetch(url, options);

    var data = await response.json();

    loading_div.style.display="none";

    if(!response.ok){
        alert("[ERROR] " + data.error);
        return null;
    }

    return data;
}

//LOGIN/CLOSE METHODS

//Login function
async function login() {
    var data = await apiRequest("/login","POST",{
        username: username_input.value,
        password: password_input.value
    })

    if(!data) return;

    user=data.user;
    session=data.session;

    //Save user and session information
    sessionStorage.setItem('user', JSON.stringify(user));
    sessionStorage.setItem('session', JSON.stringify(session));

    showDashboard();
}

//Close Register Session
async function closeRegister(){
    var data = await apiRequest("/close","POST",{
        session_id:session.id,
        balance: session.closing_balance
    })

    sessionStorage.clear();
    user=session=null;

    showLogin();
}

//Update session infos
function updateInfos(){
    document.querySelector("#user-name").textContent=user.name;
    document.querySelector("#session-id").textContent=session.id;
    document.querySelector("#opened-at").textContent=new Date(session.opened_at).toLocaleTimeString();
    document.querySelector("#balance").textContent=Number(session.closing_balance).toFixed(2);
}

//Sets dashboard visible and hides login
function showDashboard(){
    updateInfos();
    
    document.querySelector(".dashboard-container").style.display="inline-block";
    document.querySelector(".login-container").style.display="none";

    if(user.role == "ADMIN"){
        document.querySelector(".admin-only-container").style.display="inline-block";
        document.querySelectorAll(".admin-only-inputs").forEach(i=>{i.disabled=false;});
        document.querySelectorAll(".admin-only-button").forEach(i=>{i.style.display="inline-block";});
        
    }
    else{
        document.querySelector(".admin-only-container").style.display="none";
        document.querySelectorAll(".admin-only-inputs").forEach(i=>{i.disabled=true;});
        document.querySelectorAll(".admin-only-button").forEach(i=>{i.style.display="none";});
    }
}

//Sets dashboard hidden and shows login
function showLogin(){
    document.querySelector(".dashboard-container").style.display="none";
    document.querySelector(".login-container").style.display="inline-block";
}

//PRODUCT METHODS
//Get list of products
async function getProducts(){
    var data=await apiRequest("/products","GET");

    if (!data) return;

    products=data;

    barcode_list.innerHTML='';

    products.forEach(product => {
        var option=document.createElement("OPTION");
        option.value=product.barcode;
        barcode_list.appendChild(option);
    });
    searchProduct();
}

//Search product based on barcode
function searchProduct(){

    var product=products.find(p=>p.barcode === barcode_input.value);

    if(product){
        selected_product=product;
        name_input.value=product.name;
        price_input.value=product.price;
        stock_input.value=product.stock;
    }
    else{
        selected_product=null;
        name_input.value='';
        price_input.value='';
        stock_input.value='';
    }
}

//Fill Products & Sales div
async function fillProducts(e){
    if(e.target.open){
        getProducts();
        selected_product=null;
        quantity_input.value='1';
        barcode_input.value='';
        name_input.value='';
        price_input.value='';
        stock_input.value='';
        barcode_input.focus();
    }
}

//ADD stock
async function addStock(){
    if(!selected_product) return
    await apiRequest("/addStock","PATCH",{
        id:selected_product.id,
        quantity:quantity_input.value
    })
    getProducts();
}

//ADD product
async function addProduct(){
    if(!selected_product) return
    await apiRequest("/addProduct","POST",{
        name:name_input.value,
        barcode:barcode_input.value,
        price:price_input.value,
        stock:stock_input.value
    })
    getProducts();
}

//UPDATE product
async function updateProduct(){
    if(!selected_product) return
    await apiRequest("/updateProduct","PUT",{
        id:selected_product.id,
        name:name_input.value,
        barcode:barcode_input.value,
        price:price_input.value
    })
    getProducts();
}

//CART METHODS

//ADD product to cart
function addToCart(){
    if(!selected_product) return
    var product = cart.products.find(p=>p.id==selected_product.id);

    if(product){
        var index=cart.products.indexOf(product);
        cart.products[index].quantity+=Number(quantity_input.value)
    }
    else{
        cart.products.push({
            id:selected_product.id,
            price:selected_product.price,
            quantity:Number(quantity_input.value)
        });
    }



    fillCart();

}

//Remove product from cart
function removeFromCart(e){
    var index=e.target.dataset.index;

    cart.products.splice(index,1);
    
    fillCart();
}

//Fill quantity and total in cart
function evaluateCart(){
    cart.quantity=0;
    cart.total=0;

    for(var i=0;i<cart.products.length;i++){
        cart.quantity+=cart.products[i].quantity;
        cart.total+=cart.products[i].quantity*cart.products[i].price;
    }
}

//Fill cart <ul> 
function fillCart(){
    evaluateCart();

    finish_sale_fs.disabled=(cart.quantity<=0);

    cart_ul.innerHTML='';

    cart_quantity_span.textContent=cart.quantity;
    cart_total_span.textContent=cart.total.toFixed(2);

    for(var i=0;i<cart.products.length;i++){
        var product=products.find(p=>p.id==cart.products[i].id);

        var list_item=document.createElement("LI");
        list_item.textContent=`${cart.products[i].quantity}\t${product.name}\t$${(product.price*cart.products[i].quantity).toFixed(2)}`;
        cart_ul.appendChild(list_item); 
        
        var button=document.createElement("BUTTON");
        button.setAttribute("data-index", i);
        button.textContent="X";
        button.onclick=removeFromCart;
        cart_ul.appendChild(button);
    }
};

//Clear all in cart
function clearCart(){
    cart.products=[];
    fillCart();
}

//Finish sale
async function finishSale(){
    if (cart.quantity<=0) return;

    var data=await apiRequest("/addSale","POST",{
        session_id:session.id,
        payment_method:payment_method_select.value,
        products:cart.products
    });

    if(!data) return;

    session.closing_balance=data.closing_balance;

    sessionStorage.setItem('session', JSON.stringify(session));

    clearCart();
    getProducts();
    updateInfos();
}

//Get Sales History
async function getSalesHistory(){
    var data = await apiRequest(`/sales?session_id=${session.id}`);
    if(!data) return;

    sales=data;

    fillSalesHistory();
}

//Fill sales history <ul>
function fillSalesHistory(){
    if(sales.length==0) return;
    
    sales_history_ul.innerHTML='';

    var prev_id=null;
    for(const sale of sales){
        if(sale.id!=prev_id){
            var details=document.createElement("DETAILS");
            var summary=document.createElement("SUMMARY");
            summary.textContent=`${sale.timestamp} ${sale.total_price} ${sale.payment_method}`;
            
            details.appendChild(summary);
            prev_id=sale.id;
            var ul=document.createElement("UL");
            details.appendChild(ul);
            sales_history_ul.appendChild(details);
        }
        
        var item=document.createElement("LI");
        item.textContent=`${sale.quantity} ${sale.name} ${sale.subtotal}`;
        ul.appendChild(item);
        
    }
    sales_history_div.style.display="inline-block";
    sales_history_ul.focus();
}

//Hide sales history <ul>
function hideSalesHistory(){
    sales_history_div.style.display="none";
    sales_history_ul.innerHTML='';
}

//USER METHODS

//Get list of users
async function getUsers(){
    var data=await apiRequest("/users","GET");
    
    if(!data) return;
    
    users=data;

    fillStaff();
}

//Fill staff list
function fillStaff(){
    staff_list.innerHTML='';

    session_history_div.style.display="none";

    users.forEach(user=>{
        var option=document.createElement("OPTION");
        option.value=user.name;
        staff_list.appendChild(option);
    })
    staff_name_input.focus();
    searchUser();
}

//Search user based on name
function searchUser(){
    var user=users.find(u=>u.name===staff_name_input.value);

    if(user){
        selected_user=user;
        staff_role_input.value=user.role;
        staff_active_input.value=user.active;
        active_span.textContent=user.active? "Inactive" : "Active";
    }
    else{
        selected_user=null;
        staff_role_input.value='';
        staff_active_input.value='';
    }
}

//TODO : Get user session history
async function getUserSessionHistory() {
    if(!selected_user) return;
    var data = await apiRequest(`/sessionHistory?user_id=${selected_user.id}`);
    if(!data) return;

    sessions=data;

    fillUserSessionHistory();
}

//Fill session history <ul>
function fillUserSessionHistory(){
    session_history_div.style.display="inline-block";
    session_history_ul.innerHTML='';
    var header=document.createElement("LI");
    for(const label of ["ID", "Opened", "Closed", "Balance / Status"]){
        var cell=document.createElement("SPAN");
        cell.textContent=label;
        header.appendChild(cell);
    }
    session_history_ul.appendChild(header);

    for(const s of sessions){
        var item=document.createElement("LI");
        var openedDate=new Date(s.opened_at);
        var closedDate=s.closed_at ? new Date(s.closed_at) : null;
        var openedAt=`${openedDate.toLocaleDateString(undefined)} ${openedDate.toLocaleTimeString(undefined)}`;
        var closedAt=closedDate ? `${closedDate.toLocaleDateString(undefined)} ${closedDate.toLocaleTimeString(undefined)}` : "-";
        var balanceOrStatus=!s.is_closed ? "OPEN" : s.closing_balance == null ? "-" : `$${Number(s.closing_balance).toFixed(2)}`;

        for(const value of [s.id, openedAt, closedAt, balanceOrStatus]){
            var cell=document.createElement("SPAN");
            cell.textContent=value;
            item.appendChild(cell);
        }
        session_history_ul.appendChild(item);
    }
}

//Hide session history div
function hideSessionHistory(){
    session_history_div.style.display="none";
    session_history_ul.innerHTML='';
}

//Switch user Activity
async function setUserActiveInactive(){
    if(!selected_user) return;
    var data=await apiRequest("/setActiveInactive","PATCH",{
        user_id:selected_user.id,
        active:!selected_user.active
    })
    await getUsers();
}