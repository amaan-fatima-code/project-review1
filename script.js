// ============ APPOINTMENT DATA CONFIG ============
// 1) SheetDB se Google Sheet mein har booking save hogi.
//    Setup: sheetdb.io par jao -> "Create New Sheet" ya apni Google Sheet connect karo
//    -> jo API URL milega wahi neeche paste karo (format: https://sheetdb.io/api/v1/xxxxxxxx)
const SHEETDB_API_URL = "https://sheetdb.io/api/v1/p6fm41t32ftqv"; // TODO: apna SheetDB URL yahan paste karo

// 2) WhatsApp par bhi booking message chala jayega.
//    Number country code ke sath likho, bina + aur bina space (e.g. Pakistan: 92 se shuru)
const WHATSAPP_NUMBER = "923406723322"; // TODO: apna WhatsApp number yahan likho
// ==================================================

// Mobile Navbar Toggle Function
function toggleMenu() {
    const navLinks = document.getElementById('navLinks');
    navLinks.classList.toggle('active');
}

// Modal Functionality
const modal = document.getElementById('appointmentModal');
const doctorSelect = document.getElementById('doctorSelect');

function openModal(doctorName = '') {
    modal.style.display = 'flex';
    if(doctorName) {
        doctorSelect.value = doctorName;
    }
}

function closeModal() {
    modal.style.display = 'none';
}

// Close Modal when clicking outside form box
window.onclick = function(event) {
    if (event.target == modal) {
        closeModal();
    }
}

// Live Search Filter Function
function filterDoctors() {
    const searchInput = document.getElementById('doctorSearch').value.toLowerCase();
    const cards = document.querySelectorAll('.doctor-card');

    cards.forEach(card => {
        const keywords = card.getAttribute('data-keywords').toLowerCase();
        if (keywords.includes(searchInput)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Category & Department Filter Function
function filterCategory(category, e) {
    const buttons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.doctor-card');

    buttons.forEach(btn => btn.classList.remove('active'));
    
    if(e && e.target) {
        e.target.classList.add('active');
    }

    cards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (category === 'all' || cardCategory === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Form Submission Handling
function handleFormSubmit(e) {
    e.preventDefault();
    const patientName = document.getElementById('patientName').value;
    const doctor = document.getElementById('doctorSelect').value;
    const date = document.getElementById('appointmentDate').value;
    const time = document.getElementById('appointmentTime').value;

    const appointmentData = {
        name: patientName,
        doctor: doctor,
        date: date,
        time: time,
        bookedAt: new Date().toLocaleString()
    };

    // 1) Google Sheet mein save karo (background mein — form turant close ho jayega,
    //    user ko wait nahi karna padega)
    fetch(SHEETDB_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: appointmentData })
    }).catch(err => console.error("Sheet mein save nahi ho saka:", err));

    // 2) WhatsApp par bhi appointment details ka message bhej do (naya tab khulega,
    //    isliye window.open yahin, sync mein, call kar rahe hain taake popup block na ho)
    const message = encodeURIComponent(
        `New Appointment Request\nName: ${patientName}\nDoctor: ${doctor}\nDate: ${date}\nTime: ${time}`
    );
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, "_blank");

    alert(`Success! Thank you ${patientName}. Your appointment with ${doctor} on ${date} at ${time} has been recorded.`);
    closeModal();
    document.getElementById('bookingForm').reset();
}