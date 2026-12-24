const authForm = document.getElementById("authForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");

authForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const user = { username: usernameInput.value.trim() , password: passwordInput.value };
  localStorage.setItem("user", JSON.stringify(user))
  window.location.href = "login.html"
});
