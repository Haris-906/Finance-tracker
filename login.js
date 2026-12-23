const authForm = document.getElementById("authForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");

authForm.addEventListener("submit", (event) => {
  event.preventDefault();

  let savedUser = null;

  try {
    const rawUser = localStorage.getItem("user");
    savedUser = rawUser ? JSON.parse(rawUser) : null;
  } catch {
    savedUser = null;
  }

  const enteredUsername = usernameInput.value.trim();
  const enteredPassword = passwordInput.value;

  if (
    savedUser &&
    savedUser.username === enteredUsername &&
    savedUser.password === enteredPassword
  ) {
    localStorage.setItem("loggedIn", "true");
    window.location.href = "index.html";
  } else {
    alert("Invalid username or password.");
    passwordInput.value = "";
    usernameInput.focus();
  }
});
