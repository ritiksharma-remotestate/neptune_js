const loginForm = document.getElementById("login-form");
const username = document.getElementById("username");
const password = document.getElementById("password");

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (username.value === "123" && password.value === "123") {
    window.location.href = "./index.html";
  } else {
    alert("Invalid username or password");
  }
});
