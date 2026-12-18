//GLOBAL VARIABLES
const username_input=document.querySelector("input[name='username']");
const password_input=document.querySelector("input[name='password']");
const loading_div=document.querySelector("#loading-div");

const quantity_input=document.querySelector("#product-quantity");
const barcode_input=document.querySelector("#product-barcode");
const name_input=document.querySelector("#product-name");
const price_input=document.querySelector("#product-price");
const stock_input=document.querySelector("#product-stock");

const staff_name_input=document.querySelector("#staff-name");
const staff_role_input=document.querySelector("#staff-role");
const staff_active_input=document.querySelector("#staff-active");
const active_span=document.querySelector("#active-or-inactive-span");

const barcode_list=document.querySelector("#barcode-list");
const staff_list=document.querySelector("#staff-list");


var user=null;
var session=null;
var products=null;
var users = null;

var selected_product=null;
var selected_user=null;

var clockInterval = setInterval(()=>{document.querySelector("#time").textContent=new Date().toLocaleTimeString();},1000);

//METHODS
//Update session infos
function updateInfos(){
    document.querySelector("#user-name").textContent=user.name;
    document.querySelector("#session-id").textContent=session.id;
    document.querySelector("#opened-at").textContent=new Date(session.opened_at).toLocaleTimeString();
    document.querySelector("#balance").textContent=session.closing_balance.toFixed(2);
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

//ADD stock
async function addStock(){
    await apiRequest("/addStock","PATCH",{
        id:selected_product.id,
        quantity:quantity_input.value
    })
    getProducts();
}

//ADD product
async function addProduct(){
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
    await apiRequest("/updateProduct","PUT",{
        id:selected_product.id,
        name:name_input.value,
        barcode:barcode_input.value,
        price:price_input.value
    })
    getProducts();
}

//Get list of users
async function getUsers(e){
    if(e.target.open){
        var data=await apiRequest("/users","GET");
        
        if(!data) return;
        
        users=data;

        staff_list.innerHTML='';

        users.forEach(user=>{
            var option=document.createElement("OPTION");
            option.value=user.name;
            staff_list.appendChild(option);
        })

    }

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

//Login function
async function login() {
    var headers = {
        "accept": "application/json",
        "content-type": "application/json"
    };
    var body = {
        username: username_input.value,
        password: password_input.value
    };
    var response = await fetch("/login", {
        "method": "POST",
        headers:headers,
        body:JSON.stringify(body)
    });

    var data = await response.json();

    if(!response.ok){
        alert(data.error);
        return;
    }

    user=data.user;
    session=data.session;

    //Save user and session information
    sessionStorage.setItem('user', JSON.stringify(user));
    sessionStorage.setItem('session', JSON.stringify(session));

    showDashboard();
}

async function closeRegister(){
    var headers = {
        "accept": "application/json",
        "content-type": "application/json"
    };
    var body = {
        session_id:session.id,
        balance: session.closing_balance
    };
    var response = await fetch("/close", {
        "method": "POST",
        headers:headers,
        body:JSON.stringify(body)
    });

    var data = await response.json();

    if(!response.ok){
        alert(data.error);
        return;
    }

    sessionStorage.clear();
    user=session=null;

    showLogin();
}