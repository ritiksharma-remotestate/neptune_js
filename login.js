const btn = document.getElementById("submit");
const username = document.getElementById("username");
const password = document.getElementById("password");

btn.addEventListener("click", () => {
    
  if (username.value === "123" && password.value === "123") {
    window.location.href = "./index.html";
  }
});

