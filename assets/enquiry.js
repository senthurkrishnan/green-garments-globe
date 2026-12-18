import { supabase } from "./supabase-client.js";

const form = document.getElementById("ggg-enquiry-form");
const status = document.getElementById("enquiry-status");
const submit = document.getElementById("enquiry-submit");
const productInput = document.getElementById("enquiry-product-name");
const previewLink = document.getElementById("preview-enquiry");

if (previewLink && productInput) {
  previewLink.addEventListener("click", () => {
    if (previewLink.dataset.productName) productInput.value = previewLink.dataset.productName;
  });
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    status.classList.remove("error");

    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const quantityText = String(data.get("quantity") || "").trim();
    const quantity = quantityText ? Number.parseInt(quantityText, 10) : null;
    if (quantityText && (!Number.isSafeInteger(quantity) || quantity <= 0)) {
      status.textContent = "Please enter a valid quantity greater than zero.";
      status.classList.add("error");
      return;
    }

    const payload = {
      p_contact_name: String(data.get("contact_name") || "").trim(),
      p_company_name: String(data.get("company_name") || "").trim() || null,
      p_email: String(data.get("email") || "").trim(),
      p_phone: String(data.get("phone") || "").trim() || null,
      p_department: String(data.get("department") || "").trim(),
      p_product_name: String(data.get("product_name") || "").trim() || null,
      p_quantity: quantity,
      p_delivery_date: String(data.get("delivery_date") || "").trim() || null,
      p_message: String(data.get("message") || "").trim() || null
    };

    submit.disabled = true;
    submit.textContent = "Submitting…";
    try {
      const { data: enquiryId, error } = await supabase.rpc("submit_product_enquiry", payload);
      if (error) throw error;
      form.reset();
      status.textContent = "Thank you. Your enquiry has been received by Green Garments Globe. Reference: GGG-" + enquiryId + ". Our team will follow up.";
    } catch (error) {
      console.error("GGG enquiry submission failed:", error);
      status.textContent = "We could not submit your enquiry right now. Please try again or contact sentur@greengarmentsglobe.co.in.";
      status.classList.add("error");
    } finally {
      submit.disabled = false;
      submit.textContent = "Submit product enquiry ↗";
    }
  });
}
