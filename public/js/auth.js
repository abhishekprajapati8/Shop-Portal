
let loginUserId = "";
let shop_details = "";
// Switch Login/Register
function showLogin() {
    document.getElementById('login-form').classList.add('active');
    document.getElementById('register-form').classList.remove('active');
    document.querySelectorAll('.toggle-btn')[0].classList.add('active');
    document.querySelectorAll('.toggle-btn')[1].classList.remove('active');
    clearMessages();
}

function showRegister() {
    document.getElementById('register-form').classList.add('active');
    document.getElementById('login-form').classList.remove('active');
    document.querySelectorAll('.toggle-btn')[1].classList.add('active');
    document.querySelectorAll('.toggle-btn')[0].classList.remove('active');
    clearMessages();
}

// Messages
function showMessage(message, type) {
    clearMessages();
    const box = document.getElementById(type + "-message");
    box.textContent = message;
    box.style.display = "block";
    setTimeout(() => {
        box.style.display = "none";
    }, 3000);
}

function clearMessages() {
    document.getElementById("success-message").style.display = "none";
    document.getElementById("error-message").style.display = "none";
}

// Show/Hide occupation field
function toggleOccupation() {
    const userType = document.getElementById('user-type').value;
    const occupationGroup = document.getElementById('occupation-group');
    
    if (userType === "vendor" || userType === "shopkeeper") {
        occupationGroup.style.display = "block";
          openModal("vendor-modal");
        // document.getElementById("vendor-modal-title").innerText =
        //     value === "vendor" ? "Vendor Details" : "Shopkeeper Details";
    } else {
        occupationGroup.style.display = "none";
        document.getElementById("occupation").value = "";
    }
}

// Open Modal
function openModal(id) {
    document.getElementById(id).style.display = "block";
}

// Close Modal
function closeModal(id) {
    document.getElementById(id).style.display = "none";
}

// Show Other Service Input
document.getElementById("shop-service").addEventListener("change", function () {
    if (this.value === "Other") {
        document.getElementById("other-service-box").style.display = "block";
    } else {
        document.getElementById("other-service-box").style.display = "none";
    }
});

// Handle Form Submit
document.getElementById("vendor-form").addEventListener("submit", function (e) {
    e.preventDefault();

    const details = {
        name: document.getElementById("shop-name").value,
        type: document.getElementById("shop-type").value,
        email: document.getElementById("shop-email").value,
        phone: document.getElementById("shop-phone").value,
        address: document.getElementById("shop-address").value,
        description: document.getElementById("shop-description").value,
        service: document.getElementById("shop-service").value === "Other"
            ? document.getElementById("other-service").value
            : document.getElementById("shop-service").value
    };

    console.log("Form Submitted:", details);
    shop_details = details;
    closeModal("vendor-modal");
});

// ⭐ REGISTER HANDLER
async function handleRegister(event) {
    event.preventDefault();

    const data = {
        name: document.getElementById('register-name').value,
        email: document.getElementById('register-email').value,
        phone: document.getElementById('register-phone').value,
        userType: document.getElementById('user-type').value,
        occupation: document.getElementById('occupation').value,
        address: document.getElementById('register-address').value,
        password: document.getElementById('register-password').value
    };

    if(document.getElementById('user-type').value ==="vendor" || document.getElementById('user-type').value ==="shopkeeper"){
    if(!shop_details){
         return showMessage("Please enter shop details !", "error");
    }else{
      data["shop_details"] = shop_details;
      }
    }
    const confirmPassword = document.getElementById("confirm-password").value;

    if (data.password !== confirmPassword) {
        return showMessage("Passwords do not match!", "error");
    }

    // Check if email already exists
    const check = await fetch("/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email })
    });

    const exists = await check.json();
    if (exists.exists) {
        return showMessage("Email already registered!", "error");
    }

    // Register user
    const res = await fetch("/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });

    const result = await res.json();

    if (result.status === "success") {
       Swal.fire({
        title : "Success",
        text: result.msg,
        icon : "success",
        confirmButtonText : "OK"
       }).then(()=>{
        showLogin();
       })
    } else {
        showMessage(result.msg, "error");
    }
}

// ⭐ LOGIN HANDLER (OTP BASED)
async function handleLogin(event) {
    event.preventDefault();

    const data = {
        email: document.getElementById("login-email").value,
        password: document.getElementById("login-password").value
    };

    const res = await fetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });

    const result = await res.json();
    
    if(result.status ==="success"){
        Swal.fire({
            title : "Success",
            text : "Login Successfully",
            icon : "success",
            confirmButtonText : "OK"
        }).then(()=>{
            window.location.href = result.redirect;
            result;
        })
    }
    // OTP sent
    if (result.status === "otp_sent") {
        loginUserId = result.userId;
        document.getElementById("otp-modal").style.display = "block";
        return showMessage("OTP sent to your email!", "success");
    }

    // Error
    showMessage(result.msg, "error");
}

// ⭐ OTP VERIFY HANDLER
async function verifyOtp() {
    const otp = document.getElementById("otp-input").value;

    const res = await fetch("/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: loginUserId, otp })
    });

    const result = await res.json();

    if (result.status === "success") {
        window.location.href = result.redirect;
    } else {
        showMessage(result.msg, "error");
    }
}