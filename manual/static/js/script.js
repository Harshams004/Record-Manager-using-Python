/* ==========================================================================
   RECORD MANAGER JAVASCRIPT
   Features: AJAX Database Operations, Client-side Form Validation,
             Dynamic Theme Switching, Password Visibility & Strength Analytics,
             Tkinter-like Multi-Stage Humorous Dialogs, Real-time Search.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // State management
    let recordsData = [];

    // --- DOM Elements ---
    const recordForm = document.getElementById("record-form");
    const firstNameInput = document.getElementById("first_name");
    const surnameInput = document.getElementById("surname");
    const passwordInput = document.getElementById("password");
    const togglePasswordBtn = document.getElementById("toggle-password");
    const emailInput = document.getElementById("email");
    const phoneInput = document.getElementById("phone");
    const agreementCheckbox = document.getElementById("agreement");
    const strengthFill = document.getElementById("strength-fill");
    const strengthText = document.getElementById("strength-text");
    
    // Database Table
    const recordsBody = document.getElementById("records-body");
    const searchInput = document.getElementById("search-input");

    // Menus
    const themeOptions = document.querySelectorAll(".theme-option");
    const menuNew = document.getElementById("menu-new");
    const menuSave = document.getElementById("menu-save");
    const menuExit = document.getElementById("menu-exit");
    const menuHelp = document.getElementById("menu-help");
    const menuFeedback = document.getElementById("menu-feedback");
    const menuUpdate = document.getElementById("menu-update");
    const menuReadme = document.getElementById("menu-readme");
    const menuRate = document.getElementById("menu-rate");

    // General Modal
    const appModal = document.getElementById("app-modal");
    const modalTitle = document.getElementById("modal-title");
    const modalBody = document.getElementById("modal-body");
    const modalFooter = document.getElementById("modal-footer");
    const modalCloseBtn = document.getElementById("modal-close-btn");
    const modalOkBtn = document.getElementById("modal-ok-btn");

    // Specific Modals
    const feedbackModal = document.getElementById("feedback-modal");
    const updateModal = document.getElementById("update-modal");
    const rateModal = document.getElementById("rate-modal");
    
    // Humorous Exit Flow Modals
    const exitModals = [
        document.getElementById("exit-modal-1"),
        document.getElementById("exit-modal-2"),
        document.getElementById("exit-modal-3"),
        document.getElementById("exit-modal-4"),
        document.getElementById("exit-modal-5")
    ];

    // --- Toast Notifications Helper ---
    function showToast(message, type = "success", duration = 4000) {
        const container = document.getElementById("toast-container");
        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;
        
        const textSpan = document.createElement("span");
        textSpan.textContent = message;
        
        const closeBtn = document.createElement("button");
        closeBtn.className = "toast-close";
        closeBtn.innerHTML = "&times;";
        closeBtn.onclick = () => toast.remove();
        
        toast.appendChild(textSpan);
        toast.appendChild(closeBtn);
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateY(20px)";
            toast.style.transition = "all 0.3s ease";
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    // --- Load Theme from LocalStorage ---
    const savedTheme = localStorage.getItem("record-manager-theme") || "classic-dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    themeOptions.forEach(opt => {
        if (opt.getAttribute("data-theme") === savedTheme) {
            opt.classList.add("active");
        } else {
            opt.classList.remove("active");
        }
    });

    // Theme switching logic
    themeOptions.forEach(option => {
        option.addEventListener("click", (e) => {
            const theme = e.target.getAttribute("data-theme");
            document.documentElement.setAttribute("data-theme", theme);
            localStorage.setItem("record-manager-theme", theme);
            
            themeOptions.forEach(opt => opt.classList.remove("active"));
            e.target.classList.add("active");
            showToast(`Theme changed to ${e.target.textContent}`, "success", 2000);
        });
    });

    // --- AJAX: Database Fetching & Rendering ---
    async function loadRecords() {
        recordsBody.innerHTML = `
            <tr>
                <td colspan="5" class="loading-state">
                    <div class="spinner"></div>
                    <span>Fetching database logs...</span>
                </td>
            </tr>
        `;

        try {
            const response = await fetch("/api/records");
            const data = await response.json();
            
            if (response.ok) {
                recordsData = data;
                renderRecords(recordsData);
            } else {
                recordsBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--danger)">Failed to load records.</td></tr>`;
            }
        } catch (error) {
            console.error("Fetch error:", error);
            recordsBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--danger)">Server connection failed.</td></tr>`;
        }
    }

    function renderRecords(records) {
        if (records.length === 0) {
            recordsBody.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-state">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 48px; height: 48px; margin-bottom: 0.5rem; opacity: 0.5;">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        <p>No records found in database registry.</p>
                    </td>
                </tr>
            `;
            return;
        }

        recordsBody.innerHTML = "";
        records.forEach((record, index) => {
            const tr = document.createElement("tr");
            
            // Name cell
            const nameTd = document.createElement("td");
            nameTd.className = "username-cell";
            nameTd.textContent = record.username || "Unknown";
            tr.appendChild(nameTd);

            // Email cell
            const emailTd = document.createElement("td");
            emailTd.textContent = record.email || "N/A";
            tr.appendChild(emailTd);

            // Phone cell
            const phoneTd = document.createElement("td");
            phoneTd.textContent = record.phone || "N/A";
            tr.appendChild(phoneTd);

            // Agreement cell
            const agreementTd = document.createElement("td");
            const badge = document.createElement("span");
            if (record.agreement === 1) {
                badge.className = "badge-yes";
                badge.textContent = "Agreed";
            } else {
                badge.className = "badge-no";
                badge.textContent = "No";
            }
            agreementTd.appendChild(badge);
            tr.appendChild(agreementTd);

            // Actions cell (Delete)
            const actionsTd = document.createElement("td");
            actionsTd.style.textAlign = "center";
            const deleteBtn = document.createElement("button");
            deleteBtn.className = "delete-row-btn";
            deleteBtn.setAttribute("title", "Delete Record");
            deleteBtn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
            `;
            deleteBtn.onclick = () => confirmDeleteRecord(record.id, record.username);
            actionsTd.appendChild(deleteBtn);
            tr.appendChild(actionsTd);

            tr.style.opacity = "0";
            tr.style.transform = "translateY(10px)";
            tr.style.transition = "all 0.3s ease";
            
            recordsBody.appendChild(tr);
            
            // Stagger animation
            setTimeout(() => {
                tr.style.opacity = "1";
                tr.style.transform = "translateY(0)";
            }, index * 40);
        });
    }

    // --- Search / Filter Implementation ---
    searchInput.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase().strip();
        if (!query) {
            renderRecords(recordsData);
            return;
        }

        const filtered = recordsData.filter(record => {
            const nameMatch = (record.username || "").toLowerCase().includes(query);
            const emailMatch = (record.email || "").toLowerCase().includes(query);
            const phoneMatch = (record.phone || "").toLowerCase().includes(query);
            return nameMatch || emailMatch || phoneMatch;
        });

        renderRecords(filtered);
    });

    // --- Delete Record operations ---
    function confirmDeleteRecord(id, username) {
        openGeneralModal(
            "Delete Confirmation",
            `<p>Are you sure you want to delete the record for <strong>${username}</strong>?</p><p style="font-size:0.8rem; color:var(--text-muted); margin-top:0.5rem;">This action cannot be undone.</p>`,
            `<button class="btn btn-secondary" onclick="document.getElementById('app-modal').classList.remove('active')">Cancel</button>
             <button class="btn btn-danger" id="confirm-delete-action">Delete</button>`
        );

        document.getElementById("confirm-delete-action").onclick = async () => {
            closeGeneralModal();
            try {
                const response = await fetch(`/api/records/${id}`, { method: "DELETE" });
                const resData = await response.json();
                if (response.ok && resData.success) {
                    showToast("Record successfully deleted.", "success");
                    loadRecords();
                } else {
                    showToast(resData.message || "Failed to delete record.", "error");
                }
            } catch (error) {
                showToast("Network error deleting record.", "error");
            }
        };
    }

    // --- Password Strength & Visibility ---
    togglePasswordBtn.addEventListener("click", () => {
        const type = passwordInput.getAttribute("type") === "password" ? "text" : "password";
        passwordInput.setAttribute("type", type);
        
        // Toggle icon visual
        const eyeSvg = togglePasswordBtn.querySelector("svg");
        if (type === "text") {
            eyeSvg.innerHTML = `
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
            `;
            togglePasswordBtn.style.color = "var(--primary)";
        } else {
            eyeSvg.innerHTML = `
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
            `;
            togglePasswordBtn.style.color = "var(--text-muted)";
        }
    });

    passwordInput.addEventListener("input", (e) => {
        const val = e.target.value;
        let score = 0;

        if (val.length === 0) {
            strengthFill.style.width = "0%";
            strengthFill.style.backgroundColor = "transparent";
            strengthText.textContent = "Password Strength";
            strengthText.style.color = "var(--text-muted)";
            return;
        }

        if (val.length >= 6) score++;
        if (/[a-z]/.test(val)) score++;
        if (/[A-Z]/.test(val)) score++;
        if (/\d/.test(val)) score++;
        if (/[^A-Za-z0-9]/.test(val)) score++;

        let percentage = (score / 5) * 100;
        strengthFill.style.width = `${percentage}%`;

        if (score <= 2) {
            strengthFill.style.backgroundColor = "var(--danger)";
            strengthText.textContent = "Weak Password";
            strengthText.style.color = "var(--danger)";
        } else if (score <= 4) {
            strengthFill.style.backgroundColor = "var(--primary)";
            strengthText.textContent = "Medium Password";
            strengthText.style.color = "var(--primary)";
        } else {
            strengthFill.style.backgroundColor = "#22c55e"; // bright green
            strengthText.textContent = "Strong Password";
            strengthText.style.color = "#22c55e";
        }
    });

    // --- Form validation and Submission ---
    function clearFormErrors() {
        document.querySelectorAll(".error-msg").forEach(el => el.textContent = "");
    }

    recordForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearFormErrors();
        
        const firstName = firstNameInput.value.trim();
        const surname = surnameInput.value.trim();
        const password = passwordInput.value;
        const email = emailInput.value.trim();
        const phone = phoneInput.value.trim();
        const agreementChecked = agreementCheckbox.checked;

        let hasError = false;

        if (!firstName) {
            document.getElementById("first-name-error").textContent = "First name is required.";
            hasError = true;
        }
        
        if (!password) {
            document.getElementById("password-error").textContent = "Password is required.";
            hasError = true;
        }

        // Email regex check
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) {
            document.getElementById("email-error").textContent = "E-mail address is required.";
            hasError = true;
        } else if (!emailRegex.test(email)) {
            document.getElementById("email-error").textContent = "Please enter a valid e-mail address.";
            hasError = true;
        }

        // Phone digits check (must be digits and >= 8)
        const phoneDigits = phone.replace(/\D/g, "");
        if (!phone) {
            document.getElementById("phone-error").textContent = "Phone number is required.";
            hasError = true;
        } else if (phoneDigits.length < 8) {
            document.getElementById("phone-error").textContent = "Must enter a valid phone number (at least 8 digits).";
            hasError = true;
        }

        if (!agreementChecked) {
            document.getElementById("agreement-error").textContent = "You must read and agree to our terms.";
            hasError = true;
        }

        if (hasError) {
            showToast("Please correct errors in the form.", "error");
            return;
        }

        // Send submission
        try {
            const response = await fetch("/api/records", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    first_name: firstName,
                    surname: surname,
                    password: password,
                    email: email,
                    phone: phone,
                    agreement: agreementChecked ? 1 : 0
                })
            });

            const resData = await response.json();

            if (response.ok && resData.success) {
                showToast("Record successfully created!", "success");
                recordForm.reset();
                strengthFill.style.width = "0%";
                strengthText.textContent = "Password Strength";
                strengthText.style.color = "var(--text-muted)";
                loadRecords();
            } else {
                showToast(resData.message || "Failed to create record.", "error");
            }
        } catch (error) {
            showToast("Network error submitting form.", "error");
        }
    });

    // --- Modal Controllers ---
    function openGeneralModal(title, bodyHtml, footerHtml = null) {
        modalTitle.textContent = title;
        modalBody.innerHTML = bodyHtml;
        
        if (footerHtml) {
            modalFooter.innerHTML = footerHtml;
            modalFooter.style.display = "flex";
        } else {
            modalFooter.style.display = "none";
        }
        
        appModal.classList.add("active");
    }

    function closeGeneralModal() {
        appModal.classList.remove("active");
    }

    modalCloseBtn.onclick = closeGeneralModal;
    modalOkBtn.onclick = closeGeneralModal;

    // --- Menu Event Handlers ---
    
    // File Menu: New Form
    menuNew.onclick = () => {
        recordForm.reset();
        clearFormErrors();
        strengthFill.style.width = "0%";
        strengthText.textContent = "Password Strength";
        strengthText.style.color = "var(--text-muted)";
        showToast("Form fields reset successfully.", "success", 2000);
    };

    // File Menu: Save (simulated)
    menuSave.onclick = () => {
        showToast("State database successfully synced with record.txt!", "success");
    };

    // More Menu: Help
    menuHelp.onclick = () => {
        openGeneralModal(
            "Help",
            `<p style="font-size:1.1rem; text-align:center; padding:1rem 0;">This application is developed by <strong>Dev</strong>!</p>`,
            `<button class="btn btn-primary" onclick="document.getElementById('app-modal').classList.remove('active')">Close</button>`
        );
    };

    // More Menu: See ReadMe
    menuReadme.onclick = () => {
        openGeneralModal(
            "ReadMe",
            `<p>You can see the database records saved directly in the <strong>record.txt</strong> file in the local execution directory of this application.</p>
             <p style="margin-top:0.75rem;">Your user metrics and system evaluations are saved inside <strong>rate.txt</strong>.</p>`,
            `<button class="btn btn-primary" onclick="document.getElementById('app-modal').classList.remove('active')">Got it</button>`
        );
    };

    // More Menu: Feedback (Yes/No mini dialog mimicking Tkinter)
    menuFeedback.onclick = () => {
        feedbackModal.classList.add("active");
    };

    document.getElementById("feedback-yes").onclick = () => {
        feedbackModal.classList.remove("active");
        showToast("Good, now go to our official website to rate us!", "success", 5000);
    };

    document.getElementById("feedback-no").onclick = () => {
        feedbackModal.classList.remove("active");
        showToast("Get Lost!", "error", 4000);
    };

    // More Menu: Check Update (Retry/Cancel mini dialog mimicking Tkinter)
    menuUpdate.onclick = () => {
        updateModal.classList.add("active");
    };

    document.getElementById("update-retry").onclick = () => {
        updateModal.classList.remove("active");
        showToast("I already told you, update is not available, get lost!", "error", 5000);
    };

    document.getElementById("update-cancel").onclick = () => {
        updateModal.classList.remove("active");
        showToast("You are a good person, try later!", "success", 4000);
    };

    // More Menu: Rate Application
    const rateSlider = document.getElementById("rate-slider");
    const sliderDisplay = document.getElementById("slider-value-display");

    rateSlider.addEventListener("input", (e) => {
        sliderDisplay.textContent = e.target.value;
    });

    menuRate.onclick = () => {
        rateSlider.value = 25;
        sliderDisplay.textContent = 25;
        rateModal.classList.add("active");
    };

    document.getElementById("rate-cancel-btn").onclick = () => {
        rateModal.classList.remove("active");
    };
    
    document.getElementById("rate-close-btn").onclick = () => {
        rateModal.classList.remove("active");
    };

    document.getElementById("rate-submit-btn").onclick = async () => {
        const ratingVal = parseInt(rateSlider.value);
        rateModal.classList.remove("active");
        
        try {
            const response = await fetch("/api/rate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ rating: ratingVal })
            });
            const data = await response.json();
            if (response.ok && data.success) {
                showToast(`Done! Thank You, for rating us ${ratingVal}!`, "success");
            } else {
                showToast(data.message || "Failed to submit rating.", "error");
            }
        } catch (error) {
            showToast("Network error submitting rating.", "error");
        }
    };

    // --- Humorous Exit Modal Sequence Flow ---
    menuExit.onclick = () => {
        exitModals[0].classList.add("active");
    };

    // Standard cancels for exit flow
    document.querySelectorAll(".exit-no").forEach(btn => {
        btn.onclick = () => {
            exitModals.forEach(m => m.classList.remove("active"));
            showToast("Exit sequence aborted.", "success", 2000);
        };
    });

    // Progression of Exit Modals
    document.getElementById("exit-yes-1").onclick = () => {
        exitModals[0].classList.remove("active");
        exitModals[1].classList.add("active");
    };

    document.getElementById("exit-yes-2").onclick = () => {
        exitModals[1].classList.remove("active");
        exitModals[2].classList.add("active");
    };

    document.getElementById("exit-yes-3").onclick = () => {
        exitModals[2].classList.remove("active");
        exitModals[3].classList.add("active");
    };

    document.getElementById("exit-yes-4").onclick = () => {
        exitModals[3].classList.remove("active");
        exitModals[4].classList.add("active");
    };

    document.getElementById("exit-yes-5").onclick = () => {
        exitModals[4].classList.remove("active");
        
        // Show simulated "Application Terminated" state
        document.body.innerHTML = `
            <div style="height:100vh; width:100vw; background-color:#000000; color:#00ff00; display:flex; flex-direction:column; align-items:center; justify-content:center; font-family:'Courier New', monospace; font-size:1.5rem; text-shadow:0 0 10px #00ff00;">
                <p style="margin-bottom: 20px;">[System Status]: TERMINATING RUNTIME SESSION...</p>
                <p style="font-size:1rem; color:#888;">Session offline. You may close this tab safely.</p>
                <button onclick="window.location.reload()" style="background:none; border:2px solid #00ff00; color:#00ff00; padding:10px 20px; font-family:inherit; font-size:1rem; cursor:pointer; margin-top:30px; border-radius:4px; box-shadow:0 0 10px #00ff00; text-shadow:none;">Reboot App</button>
            </div>
        `;
    };

    // Close modals on clicking overlay background
    window.onclick = (e) => {
        if (e.target.classList.contains("modal-overlay")) {
            // Check which modal was active and close it
            e.target.classList.remove("active");
        }
    };

    // Initial Loading of Data records
    loadRecords();
});

// Helper prototypes helper
String.prototype.strip = function() {
    return this.trim();
};
