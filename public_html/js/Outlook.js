const GOOGLE_SCRIPT_URL =
"https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec";


document.querySelectorAll(".ag-newsletter-form")
.forEach(form=>{


form.addEventListener("submit", async function(e){

e.preventDefault();


const data = {

firstName:
form.firstName.value,

email:
form.email.value,

country:
form.country.value,

company:
form.company.value,

consent:
form.consent.checked

};


try{


await fetch(GOOGLE_SCRIPT_URL,{

method:"POST",

mode:"no-cors",

body:JSON.stringify(data)

});


form.querySelector(".ag-form-message").innerHTML =
"✓ Thank you. You are now subscribed to AG Outlook™.";


form.reset();


}

catch(error){

form.querySelector(".ag-form-message").innerHTML =
"Unable to submit. Please try again.";

}


});


});