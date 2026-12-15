//GLOBAL VARIABLES
var username_input=document.querySelector("input[name='username']");
var password_input=document.querySelector("input[name='password']");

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

    //Sets dashboard visible
    document.querySelector(".dashboard-container").style.display="inline-block";
    document.querySelector(".login-container").style.display="none";
}

