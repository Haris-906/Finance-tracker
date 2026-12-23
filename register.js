const authForm = document.getElementById("authForm");


authForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const user = { username, password };
  localStorage.setItem("user", JSON.stringify(user))
  window.location.href = "login.html"
});
