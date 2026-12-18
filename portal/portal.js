import { supabase } from "../assets/supabase-client.js";

const form = document.getElementById("auth-form");
const loginTab = document.getElementById("login-tab");
const signupTab = document.getElementById("signup-tab");
const signupFields = document.getElementById("signup-fields");
const submitButton = document.getElementById("submit-button");
const feedback = document.getElementById("feedback");
let mode = "login";

function showMessage(message, isError = false) {
  feedback.textContent = message;
  feedback.classList.toggle("error", isError);
  feedback.classList.add("show");
}
function setMode(nextMode) {
  mode = nextMode;
  const signup = mode === "signup";
  loginTab.setAttribute("aria-selected", String(!signup));
  signupTab.setAttribute("aria-selected", String(signup));
  signupFields.hidden = !signup;
  submitButton.textContent = signup ? "CREATE BUYER ACCOUNT" : "SIGN IN SECURELY";
  form.elements.password.autocomplete = signup ? "new-password" : "current-password";
  feedback.classList.remove("show", "error");
}
loginTab.addEventListener("click", () => setMode("login"));
signupTab.addEventListener("click", () => setMode("signup"));

async function ensureBuyerProfile(user, formData) {
  // Only create a buyer profile when one does not already exist.
  const { data: existing, error: lookupError } = await supabase
    .from("buyer_profiles")
    .select("id")
    .eq("user_id", user.id)
    .limit(1);
  if (lookupError) throw lookupError;
  if (existing && existing.length) return;

  const meta = user.user_metadata || {};
  const { error } = await supabase.from("buyer_profiles").insert({
    user_id: user.id,
    company_name: formData.company_name || meta.company_name || null,
    contact_name: formData.contact_name || meta.contact_name || null,
    email: user.email,
    country: formData.country || meta.country || null
  });
  if (error) throw error;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  feedback.classList.remove("show", "error");
  submitButton.disabled = true;
  const values = new FormData(form);
  const email = String(values.get("email") || "").trim();
  const password = String(values.get("password") || "");
  const contactName = String(values.get("contact_name") || "").trim();
  const companyName = String(values.get("company_name") || "").trim();
  const country = String(values.get("country") || "").trim();

  try {
    if (mode === "signup") {
      if (!contactName) throw new Error("Please enter the contact name.");
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.href.split("?")[0],
          data: { contact_name: contactName, company_name: companyName, country }
        }
      });
      if (error) throw error;
      if (data.session && data.user) {
        await ensureBuyerProfile(data.user, {contact_name:contactName,company_name:companyName,country});
        showMessage("Your account has been created and your buyer profile is saved. The protected buyer workspace will be enabled in the next development step.");
      } else {
        showMessage("Registration received. Please open the confirmation email sent by Supabase, confirm your email address, then return here and sign in.");
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const { data: adminResult, error: adminError } = await supabase.rpc("is_ggg_admin");
      if (adminError) throw adminError;
      if (adminResult === true) {
        showMessage("Administrator sign-in successful. The protected GGG admin dashboard is the next module being prepared.");
      } else {
        await ensureBuyerProfile(data.user, {});
        showMessage("Sign-in successful. Your account is verified. The protected buyer workspace is the next module being prepared.");
      }
    }
  } catch (error) {
    const message = error?.message || "Something went wrong. Please try again.";
    showMessage(message, true);
  } finally {
    submitButton.disabled = false;
  }
});

const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
  if (event === "PASSWORD_RECOVERY") {
    showMessage("Password recovery link verified. Please use the password reset flow from the email.");
  }
});
