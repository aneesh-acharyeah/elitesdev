(function() {
    'use strict';
    
    let formStartTime = null;
    
    function init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', setup);
        } else {
            setup();
        }
    }
    
    function setup() {
        const step3 = document.querySelector('.edw-wizard-panel[data-wizard-panel="3"]');
        const form = document.getElementById('edw-consultationWizardForm');
        
        if (!step3 || !form) {
            console.error('❌ Form elements not found');
            return;
        }
        
        formStartTime = Date.now();
        
        injectCaptcha(step3);
        injectStyles();
        interceptSubmit(form);
        
        console.log('✅ CAPTCHA loaded');
    }
    
    function injectCaptcha(step3) {
        const navBar = step3.querySelector('.edw-wizard-nav-bar');
        if (!navBar) return;
        
        const html = `
            <div class="captcha-minimal">
                <div class="captcha-row">
                    <div class="captcha-image-wrapper">
                        <img src="generate_captcha.php?t=${Date.now()}" id="captcha-img" alt="Security code">
                        <button type="button" id="captcha-refresh" title="New code">🔄</button>
                    </div>
                    <input type="text" id="captcha-input" placeholder="Enter code above" maxlength="6" autocomplete="off" required>
                </div>
            </div>
            <input type="text" name="hp_email" style="position:absolute;left:-9999px;opacity:0;" tabindex="-1">
        `;
        
        navBar.insertAdjacentHTML('beforebegin', html);
        
        document.getElementById('captcha-refresh').onclick = refreshCaptcha;
    }
    
    function refreshCaptcha() {
        const img = document.getElementById('captcha-img');
        const input = document.getElementById('captcha-input');
        
        img.src = `generate_captcha.php?t=${Date.now()}`;
        input.value = '';
        
        const btn = document.getElementById('captcha-refresh');
        btn.style.transform = 'rotate(360deg)';
        setTimeout(() => btn.style.transform = '', 300);
    }
    
    function interceptSubmit(form) {
        form.addEventListener('submit', function(e) {
            const step3 = document.querySelector('.edw-wizard-panel[data-wizard-panel="3"]');
            if (!step3 || !step3.classList.contains('edw-is-visible')) {
                return;
            }
            
            e.preventDefault();
            e.stopImmediatePropagation();
            
            if (!validate()) return;
            
            submitForm(form);
        }, true);
    }
    
    function validate() {
        const hp = document.querySelector('input[name="hp_email"]');
        if (hp && hp.value) {
            alert('Spam detected');
            return false;
        }
        
        const elapsed = (Date.now() - formStartTime) / 1000;
        if (elapsed < 3) {
            alert(`Please wait ${Math.ceil(3 - elapsed)} more seconds`);
            return false;
        }
        
        const input = document.getElementById('captcha-input');
        if (!input.value || input.value.length !== 6) {
            alert('Please enter the security code');
            input.focus();
            return false;
        }
        
        return true;
    }
    
    async function submitForm(form) {
        const formData = new FormData(form);
        const captchaCode = document.getElementById('captcha-input').value;
        
        formData.set('captcha_code', captchaCode.toUpperCase());
        formData.set('captcha_ts', formStartTime);
        
        const data = Object.fromEntries(formData);
        
        const btn = form.querySelector('button[type="submit"]');
        const label = btn.querySelector('span');
        const originalText = label.textContent;
        
        btn.disabled = true;
        label.textContent = 'Sending...';
        
        try {
            const res = await fetch('process_booking.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            const result = await res.json();
            
            if (result.success) {
                label.textContent = '✓ Success!';
                btn.style.background = 'linear-gradient(135deg, #10B981, #059669)';
                setTimeout(() => {
                    alert(result.message);
                    window.location.reload();
                }, 1500);
            } else {
                throw new Error(result.message);
            }
        } catch (err) {
            alert('Error: ' + err.message);
            label.textContent = originalText;
            btn.disabled = false;
            refreshCaptcha();
        }
    }
    
    function injectStyles() {
        if (document.getElementById('captcha-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'captcha-styles';
        style.textContent = `
            /* Fix form height - no scrolling needed */
            .edw-consultation-form-block {
                max-height: none !important;
                height: auto !important;
            }
            
            .edw-wizard-panel-content {
                overflow-y: visible !important;
                max-height: none !important;
            }
            
            /* Minimal CAPTCHA - no headers */
            .captcha-minimal {
                margin-bottom: 1.25rem;
            }
            
            .captcha-row {
                display: grid;
                grid-template-columns: 180px 1fr;
                gap: 1rem;
                align-items: center;
                background: rgba(255,215,0,0.05);
                border: 1px solid rgba(255,215,0,0.2);
                border-radius: 10px;
                padding: 0.75rem;
            }
            
            .captcha-image-wrapper {
                position: relative;
                border: 1px solid rgba(255,215,0,0.25);
                border-radius: 6px;
                overflow: hidden;
                background: rgba(0,0,0,0.3);
            }
            
            #captcha-img {
                display: block;
                width: 100%;
                height: auto;
            }
            
            #captcha-refresh {
                position: absolute;
                top: 4px;
                right: 4px;
                width: 26px;
                height: 26px;
                background: rgba(0,0,0,0.8);
                border: 1px solid rgba(255,215,0,0.4);
                border-radius: 4px;
                cursor: pointer;
                transition: all 0.3s ease;
                font-size: 0.9rem;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            #captcha-refresh:hover {
                background: rgba(255,215,0,0.2);
                transform: scale(1.05);
            }
            
            #captcha-input {
                width: 100%;
                padding: 0.65rem 1rem;
                background: rgba(255,215,0,0.06);
                border: 2px solid rgba(255,215,0,0.2);
                border-radius: 8px;
                color: #fff;
                font-size: 1rem;
                font-weight: 700;
                text-align: center;
                font-family: 'Courier New', monospace;
                letter-spacing: 0.3rem;
                text-transform: uppercase;
                transition: all 0.3s ease;
            }
            
            #captcha-input::placeholder {
                color: rgba(255,255,255,0.3);
                font-size: 0.85rem;
                letter-spacing: normal;
            }
            
            #captcha-input:focus {
                outline: none;
                background: rgba(255,215,0,0.12);
                border-color: #FFD700;
                box-shadow: 0 0 0 3px rgba(255,215,0,0.15);
            }
            
            @media (max-width: 768px) {
                .captcha-row {
                    grid-template-columns: 1fr;
                    gap: 0.75rem;
                }
                
                .captcha-image-wrapper {
                    max-width: 180px;
                    margin: 0 auto;
                }
                
                #captcha-input {
                    font-size: 0.95rem;
                    letter-spacing: 0.25rem;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    init();
})();
