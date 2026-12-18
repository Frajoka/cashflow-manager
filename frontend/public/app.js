//GLOBAL VARIABLES
const username_input=document.querySelector("input[name='username']");
const password_input=document.querySelector("input[name='password']");

var user=null;
var session=null;
var products=null;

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

//Get list of products
async function getProducts(){
    var headers = {
        "accept": "application/json",
    };
    var response = await fetch("/products", {
        "method": "GET",
        headers:headers
    });

    var data = await response.json();

    if(!response.ok){
        alert(data.error);
        return null;
    }

    return data;
}

//Get list of users
async function getUsers(){
    var headers = {
        "accept": "application/json",
    };
    var response = await fetch("/users", {
        "method": "GET",
        headers:headers
    });

    var data = await response.json();

    if(!response.ok){
        alert(data.error);
        return null;
    }

    return data;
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