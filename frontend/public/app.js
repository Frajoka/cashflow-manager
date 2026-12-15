//GLOBAL VARIABLES
var username_input=document.querySelector("input[name='username']");
var password_input=document.querySelector("input[name='password']");

//Login function
async function login() {
    var headers = {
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

    alert(response.status == 200);
}