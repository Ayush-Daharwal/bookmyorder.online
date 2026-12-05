import nodemailer from 'nodemailer';

// Email Service for bookmyorder.online
// Connects to configured SMTP (Gmail using App Password)
// Powered by: team@bookmyorder <support.bookmyorder.online@gmail.com>

class EmailService {
  constructor() {
    this.transporter = null;
    this.initTransporter();
  }

  getSmtpCredentials() {
    const user = (process.env.EMAIL_USER || process.env.SMTP_USER || '').trim();
    const rawPass = process.env.EMAIL_PASS || process.env.SMTP_PASS || '';
    const pass = rawPass.replace(/\s+/g, '');
    return { user, pass };
  }

  createSmtpTransporter({ host, port, secure, user, pass }) {
    return nodemailer.createTransport({
      host,
      port,
      secure,
      requireTLS: !secure,
      connectionTimeout: 6000,
      greetingTimeout: 6000,
      socketTimeout: 8000,
      auth: { user, pass },
    });
  }

  initTransporter() {
    const { user, pass } = this.getSmtpCredentials();
    const customHost = (process.env.SMTP_HOST || '').trim();
    const customPort = parseInt(process.env.SMTP_PORT || '', 10);

    if (user && pass) {
      try {
        const host = customHost || 'smtp.gmail.com';
        const port = Number.isFinite(customPort) && customPort > 0 ? customPort : 465;
        const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;

        this.transporter = this.createSmtpTransporter({ host, port, secure, user, pass });
        console.log(`[EmailService] Configured SMTP transporter (${host}:${port}) for: ${user}`);
      } catch (err) {
        console.warn(`[EmailService] SMTP initialization failed: ${err.message}.`);
        this.transporter = null;
      }
    } else if (process.env.RESEND_API_KEY || process.env.BREVO_API_KEY) {
      console.log('[EmailService] Configured HTTPS email API transport.');
    } else {
      console.warn('[EmailService] Email credentials missing in environment (EMAIL_USER/EMAIL_PASS or RESEND_API_KEY/BREVO_API_KEY).');
    }
  }

  async sendViaHttpApi({ fromEmail, fromName, to, subject, html, text }) {
    const resendKey = (process.env.RESEND_API_KEY || '').trim();
    if (resendKey) {
      const senderEmail = (process.env.EMAIL_FROM || 'onboarding@resend.dev').trim();
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `${fromName} <${senderEmail}>`,
          to: [to],
          subject,
          html,
          text: text || subject,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        console.log(`[EmailService] Resend email delivered to ${to}: ${data.id || 'ok'}`);
        return { success: true, messageId: data.id, simulated: false };
      }
      throw new Error(data.message || `Resend HTTP ${res.status}`);
    }

    const brevoKey = (process.env.BREVO_API_KEY || '').trim();
    if (brevoKey) {
      const senderEmail = (process.env.EMAIL_FROM || fromEmail || 'support.bookmyorder.online@gmail.com').trim();
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': brevoKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: fromName, email: senderEmail },
          to: [{ email: to }],
          subject,
          htmlContent: html,
          textContent: text || subject,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        console.log(`[EmailService] Brevo email delivered to ${to}: ${data.messageId || 'ok'}`);
        return { success: true, messageId: data.messageId, simulated: false };
      }
      throw new Error(data.message || `Brevo HTTP ${res.status}`);
    }

    return null;
  }

  async sendMail({ to, subject, html, text }) {
    const { user, pass } = this.getSmtpCredentials();
    const fromEmail = user || 'support.bookmyorder.online@gmail.com';
    const fromName = (process.env.EMAIL_FROM_NAME || 'team@bookmyorder').trim();
    const from = `"${fromName}" <${fromEmail}>`;

    // 1. Prefer HTTPS Email API if configured (port 443 — never blocked on Render)
    if (process.env.RESEND_API_KEY || process.env.BREVO_API_KEY) {
      try {
        const httpResult = await this.sendViaHttpApi({ fromEmail, fromName, to, subject, html, text });
        if (httpResult) return httpResult;
      } catch (httpErr) {
        console.error(`[EmailService] HTTPS email API delivery failed for ${to}: ${httpErr.message}`);
      }
    }

    // 2. Try SMTP transport (465 SSL, with automatic 587 STARTTLS fallback)
    if (user && pass) {
      if (!this.transporter) {
        this.initTransporter();
      }

      if (this.transporter) {
        try {
          const info = await this.transporter.sendMail({
            from,
            to,
            subject,
            text: text || subject,
            html,
          });
          console.log(`[EmailService] Real email successfully delivered to ${to}: ${info.messageId}`);
          return { success: true, messageId: info.messageId, simulated: false };
        } catch (err) {
          console.warn(`[EmailService] Primary SMTP error for ${to}: ${err.message}. Trying port 587 STARTTLS fallback...`);
          try {
            const fallbackHost = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
            const fallbackTransporter = this.createSmtpTransporter({
              host: fallbackHost,
              port: 587,
              secure: false,
              user,
              pass,
            });
            const retryInfo = await fallbackTransporter.sendMail({
              from,
              to,
              subject,
              text: text || subject,
              html,
            });
            this.transporter = fallbackTransporter;
            console.log(`[EmailService] Fallback SMTP (587) email delivered to ${to}: ${retryInfo.messageId}`);
            return { success: true, messageId: retryInfo.messageId, simulated: false };
          } catch (retryErr) {
            console.error(`[EmailService] SMTP delivery failed to ${to}: ${retryErr.message}`);
            if (process.env.ALLOW_SIMULATED_OTP !== 'true') {
              return {
                success: false,
                simulated: false,
                error: retryErr.message,
              };
            }
          }
        }
      }
    }

    // 3. Simulated fallback ONLY when explicitly enabled for local offline testing
    if (process.env.ALLOW_SIMULATED_OTP === 'true') {
      console.log(`\n================== 📧 BOOKMYORDER EMAIL DISPATCH (SIMULATED) 📧 ==================`);
      console.log(`FROM: ${from}`);
      console.log(`TO: ${to}`);
      console.log(`SUBJECT: ${subject}`);
      console.log(`TIME: ${new Date().toISOString()}`);
      console.log(`CONTENT PREVIEW: ${text || subject}`);
      console.log(`=======================================================================\n`);
      return { success: true, simulated: true, to, subject };
    }

    return {
      success: false,
      simulated: false,
      error: 'Email service is not configured on the server (set EMAIL_USER/EMAIL_PASS or RESEND_API_KEY/BREVO_API_KEY).',
    };
  }

  // ==============================================================
  // 1. PARTNER REGISTRATION & VERIFICATION EMAIL
  // ==============================================================
  async sendPartnerRegistrationEmail({ to, restaurantName, managerName, applicationId, phone }) {
    const subject = `🏪 Partner Application Received: "${restaurantName}" - bookmyorder.online`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 620px; margin: 0 auto; padding: 28px; border: 1px solid #E5E7EB; border-radius: 20px; background-color: #ffffff; color: #1F2937;">
        
        <!-- Header -->
        <div style="border-bottom: 2px solid #14382B; padding-bottom: 16px; margin-bottom: 20px;">
          <table style="width: 100%;">
            <tr>
              <td>
                <h1 style="color: #14382B; margin: 0; font-size: 22px; font-weight: 800;">bookmyorder.online</h1>
                <p style="color: #6B7280; font-size: 12px; margin: 4px 0 0;">Partner Onboarding &amp; Verification Desk</p>
              </td>
              <td style="text-align: right;">
                <span style="background-color: #FEF3C7; color: #92400E; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 20px; border: 1px solid #FDE68A;">
                  APPLICATION RECEIVED
                </span>
              </td>
            </tr>
          </table>
        </div>

        <!-- Greeting -->
        <p style="font-size: 15px; font-weight: 700; color: #111827; margin: 0 0 12px;">Dear ${managerName || 'Restaurant Partner'},</p>
        <p style="font-size: 13px; color: #4B5563; line-height: 1.6; margin: 0 0 18px;">
          Thank you for registering <strong>${restaurantName}</strong> on the bookmyorder.online Partner Platform. We have successfully logged your onboarding application and initiated business document verification.
        </p>

        <!-- Application Summary Card -->
        <div style="background-color: #FAF8F5; border: 1px solid #E8E1D1; border-radius: 14px; padding: 18px; margin-bottom: 20px;">
          <h4 style="margin: 0 0 10px; font-size: 13px; color: #14382B; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">Application Credentials &amp; Summary</h4>
          <table style="width: 100%; font-size: 13px; color: #374151;">
            <tr>
              <td style="padding: 4px 0; color: #6B7280; width: 40%;">Restaurant Name:</td>
              <td style="padding: 4px 0; font-weight: 700; color: #111827;">${restaurantName}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #6B7280;">Manager In-Charge:</td>
              <td style="padding: 4px 0; font-weight: 600;">${managerName}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #6B7280;">Registered Phone:</td>
              <td style="padding: 4px 0; font-weight: 600;">+91 ${phone || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #6B7280;">Registered Email:</td>
              <td style="padding: 4px 0; font-weight: 600; color: #14382B;">${to}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #6B7280;">Application Ref ID:</td>
              <td style="padding: 4px 0; font-family: monospace; font-size: 12px; color: #4B5563;">${applicationId || 'APP-' + Date.now()}</td>
            </tr>
          </table>
        </div>

        <!-- Next Steps -->
        <div style="background-color: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 14px; padding: 16px; margin-bottom: 20px;">
          <p style="margin: 0; font-size: 13px; font-weight: 700; color: #065F46;">What Happens Next?</p>
          <p style="margin: 6px 0 0; font-size: 12px; color: #047857; line-height: 1.5;">
            Our Super Admin verification team in Bhopal will review your trade licenses (FSSAI/GSTIN) and uploaded kitchen/table photos within <strong>2 to 4 business hours</strong>. Once approved, your Partner POS and KDS will be activated instantly.
          </p>
        </div>

        <!-- Security Notice -->
        <p style="font-size: 11px; color: #9CA3AF; line-height: 1.5; margin: 0 0 16px;">
          🔒 Security Notice: While using our platform, no raw password keystrokes are recorded or tracked. Keep your login credentials safe. If you did not initiate this registration, please contact our support desk immediately.
        </p>

        <!-- Footer -->
        <div style="border-top: 1px solid #E5E7EB; padding-top: 14px; font-size: 11px; color: #9CA3AF; text-align: center;">
          bookmyorder.online &bull; Priority Partner Onboarding Desk &bull; Bhopal, Madhya Pradesh<br />
          Contact Support: support.bookmyorder.online@gmail.com
        </div>
      </div>
    `;

    return this.sendMail({
      to,
      subject,
      html,
      text: `Hello ${managerName},\nYour partner registration for "${restaurantName}" has been received. Our admin team will review your application within 2-4 hours. Registered email: ${to}. Reference ID: ${applicationId}.`,
    });
  }

  // ==============================================================
  // 2. RESTAURANT STAFF ONBOARDING & VERIFICATION EMAIL
  // ==============================================================
  async sendStaffVerificationEmail({ to, staffName, restaurantName, role, staffId, phone, monthlySalary }) {
    const subject = `👥 Welcome to the Team: Staff Verification for "${restaurantName}" - bookmyorder.online`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 620px; margin: 0 auto; padding: 28px; border: 1px solid #E5E7EB; border-radius: 20px; background-color: #ffffff; color: #1F2937;">
        
        <!-- Header -->
        <div style="border-bottom: 2px solid #14382B; padding-bottom: 16px; margin-bottom: 20px;">
          <table style="width: 100%;">
            <tr>
              <td>
                <h1 style="color: #14382B; margin: 0; font-size: 22px; font-weight: 800;">bookmyorder.online</h1>
                <p style="color: #6B7280; font-size: 12px; margin: 4px 0 0;">Partner Staff &amp; Payroll Management System</p>
              </td>
              <td style="text-align: right;">
                <span style="background-color: #ECFDF5; color: #065F46; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 20px; border: 1px solid #A7F3D0;">
                  STAFF VERIFIED
                </span>
              </td>
            </tr>
          </table>
        </div>

        <!-- Greeting -->
        <p style="font-size: 15px; font-weight: 700; color: #111827; margin: 0 0 12px;">Namaste ${staffName},</p>
        <p style="font-size: 13px; color: #4B5563; line-height: 1.6; margin: 0 0 18px;">
          You have been registered as an official staff member at <strong>${restaurantName}</strong> on the bookmyorder.online Partner Management platform. Your email address has been linked for attendance tracking, daily shifts, and automated monthly salary payslip delivery.
        </p>

        <!-- Staff Profile Details Card -->
        <div style="background-color: #FAF8F5; border: 1px solid #E8E1D1; border-radius: 14px; padding: 18px; margin-bottom: 20px;">
          <h4 style="margin: 0 0 10px; font-size: 13px; color: #14382B; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">Staff Record &amp; Job Designation</h4>
          <table style="width: 100%; font-size: 13px; color: #374151;">
            <tr>
              <td style="padding: 4px 0; color: #6B7280; width: 40%;">Restaurant Partner:</td>
              <td style="padding: 4px 0; font-weight: 700; color: #111827;">${restaurantName}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #6B7280;">Employee Name:</td>
              <td style="padding: 4px 0; font-weight: 600;">${staffName}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #6B7280;">Designation / Role:</td>
              <td style="padding: 4px 0; font-weight: 700; color: #D84315;">${role || 'Chef'}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #6B7280;">Registered Email:</td>
              <td style="padding: 4px 0; font-weight: 600; color: #14382B;">${to}</td>
            </tr>
            ${phone ? `<tr><td style="padding: 4px 0; color: #6B7280;">Contact Number:</td><td style="padding: 4px 0; font-weight: 600;">+91 ${phone}</td></tr>` : ''}
            ${monthlySalary ? `<tr><td style="padding: 4px 0; color: #6B7280;">Monthly Base Pay:</td><td style="padding: 4px 0; font-weight: 800; color: #047857;">₹${Number(monthlySalary).toLocaleString()}</td></tr>` : ''}
            <tr>
              <td style="padding: 4px 0; color: #6B7280;">Employee System ID:</td>
              <td style="padding: 4px 0; font-family: monospace; font-size: 12px; color: #6B7280;">${staffId || 'STF-' + Date.now()}</td>
            </tr>
          </table>
        </div>

        <!-- Instructions -->
        <div style="background-color: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 14px; padding: 16px; margin-bottom: 20px;">
          <p style="margin: 0; font-size: 13px; font-weight: 700; color: #166534;">Automated Payroll &amp; Attendance Policy</p>
          <p style="margin: 6px 0 0; font-size: 12px; color: #15803D; line-height: 1.5;">
            Your daily attendance (full day, half day, or leave) will be logged by your floor manager. At the end of every calendar month, your official verified payslip statement will be emailed directly to this address.
          </p>
        </div>

        <!-- Footer -->
        <div style="border-top: 1px solid #E5E7EB; padding-top: 14px; font-size: 11px; color: #9CA3AF; text-align: center;">
          bookmyorder.online &bull; Partner Staff Directory &bull; ${restaurantName}<br />
          For corrections or payroll queries, please speak to your restaurant manager.
        </div>
      </div>
    `;

    return this.sendMail({
      to,
      subject,
      html,
      text: `Hello ${staffName},\nYou have been registered as ${role || 'Staff'} at ${restaurantName}. Your email ${to} is now verified for monthly payroll and attendance statements.`,
    });
  }

  // ==============================================================
  // 3. USER / DINER IDENTITY & EMAIL VERIFICATION EMAIL (OTP)
  // ==============================================================
  async sendUserEmailVerificationEmail({ to, userName, otpCode, purpose = 'Email Identity Verification' }) {
    const subject = `🔐 Your 6-Digit ${purpose} Code: ${otpCode} - bookmyorder.online`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 28px; border: 1px solid #E5E7EB; border-radius: 20px; background-color: #ffffff; color: #1F2937;">
        
        <!-- Header -->
        <div style="border-bottom: 2px solid #14382B; padding-bottom: 16px; margin-bottom: 20px;">
          <table style="width: 100%;">
            <tr>
              <td>
                <h1 style="color: #14382B; margin: 0; font-size: 22px; font-weight: 800;">bookmyorder.online</h1>
                <p style="color: #6B7280; font-size: 12px; margin: 4px 0 0;">Skip The Queue &amp; Dine Fine</p>
              </td>
              <td style="text-align: right;">
                <span style="background-color: #E0E7FF; color: #3730A3; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 20px; border: 1px solid #C7D2FE;">
                  SECURITY OTP
                </span>
              </td>
            </tr>
          </table>
        </div>

        <!-- Greeting -->
        <p style="font-size: 15px; font-weight: 700; color: #111827; margin: 0 0 10px;">Hello ${userName || 'Diner'},</p>
        <p style="font-size: 13px; color: #4B5563; line-height: 1.6; margin: 0 0 18px;">
          You requested a 6-digit verification code to complete your <strong>${purpose}</strong> on bookmyorder.online. Use the security code below to confirm your account identity:
        </p>

        <!-- Big 6-Digit OTP Box -->
        <div style="background-color: #FAF8F5; border: 2px dashed #D84315; border-radius: 16px; padding: 22px; text-align: center; margin: 20px 0;">
          <span style="font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #D84315; font-family: monospace;">${otpCode}</span>
          <p style="font-size: 11px; color: #6B7280; margin: 8px 0 0; font-weight: 600;">Valid for 10 minutes &bull; Single-use only</p>
        </div>

        <!-- Security Advisories -->
        <div style="background-color: #FEF2F2; border: 1px solid #FECACA; border-radius: 12px; padding: 14px; margin-bottom: 18px;">
          <p style="margin: 0; font-size: 12px; font-weight: 700; color: #991B1B;">⚠️ Security Warning</p>
          <p style="margin: 4px 0 0; font-size: 11px; color: #B91C1C; line-height: 1.5;">
            Never share this verification code with anyone, including bookmyorder staff. Our team will never ask for your password or OTP.
          </p>
        </div>

        <p style="font-size: 11px; color: #9CA3AF; line-height: 1.5; margin: 0 0 16px;">
          🔒 Zero Keystroke Logging: While entering your credentials on our platform, no keystrokes are recorded or tracked.
        </p>

        <!-- Footer -->
        <div style="border-top: 1px solid #E5E7EB; padding-top: 14px; font-size: 11px; color: #9CA3AF; text-align: center;">
          bookmyorder.online &bull; Priority Support Desk &bull; Bhopal, Madhya Pradesh<br />
          Need assistance? Contact support.bookmyorder.online@gmail.com
        </div>
      </div>
    `;

    return this.sendMail({
      to,
      subject,
      html,
      text: `Hello ${userName || 'Diner'},\nYour ${purpose} code is ${otpCode}. Valid for 10 minutes. Do not share this code with anyone.`,
    });
  }

  // Generic sendOtpEmail mapping to sendUserEmailVerificationEmail
  async sendOtpEmail(to, otpCode, purpose = 'Verification') {
    return this.sendUserEmailVerificationEmail({ to, otpCode, purpose });
  }

  // ==============================================================
  // 4. GOOGLE OAUTH VERIFIED WELCOME EMAIL
  // ==============================================================
  async sendGoogleVerificationWelcomeEmail({ to, userName }) {
    const subject = `🌐 Google Account Verified & Linked - bookmyorder.online`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 28px; border: 1px solid #E5E7EB; border-radius: 20px; background-color: #ffffff; color: #1F2937;">
        
        <!-- Header -->
        <div style="border-bottom: 2px solid #14382B; padding-bottom: 16px; margin-bottom: 20px;">
          <table style="width: 100%;">
            <tr>
              <td>
                <h1 style="color: #14382B; margin: 0; font-size: 22px; font-weight: 800;">bookmyorder.online</h1>
                <p style="color: #6B7280; font-size: 12px; margin: 4px 0 0;">Skip The Queue &amp; Dine Fine</p>
              </td>
              <td style="text-align: right;">
                <span style="background-color: #ECFDF5; color: #047857; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 20px; border: 1px solid #A7F3D0;">
                  GOOGLE VERIFIED
                </span>
              </td>
            </tr>
          </table>
        </div>

        <!-- Greeting -->
        <p style="font-size: 15px; font-weight: 700; color: #111827; margin: 0 0 10px;">Welcome ${userName || 'Diner'}!</p>
        <p style="font-size: 13px; color: #4B5563; line-height: 1.6; margin: 0 0 18px;">
          Your Google account has been securely authenticated and linked to your <strong>bookmyorder.online</strong> dining profile. Your email <strong>${to}</strong> has been marked as verified with an official Blue Verified ID Badge.
        </p>

        <!-- Feature List -->
        <div style="background-color: #FAF8F5; border: 1px solid #E8E1D1; border-radius: 14px; padding: 16px; margin-bottom: 18px;">
          <h4 style="margin: 0 0 8px; font-size: 12px; color: #14382B; font-weight: 800; text-transform: uppercase;">What You Can Do Now</h4>
          <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: #374151; line-height: 1.8;">
            <li>Book tables instantly (Corner, Window, Booth, Terrace) with zero queue wait.</li>
            <li>Pre-order your food dishes to arrive fresh and hot at your table.</li>
            <li>Receive instant digital receipts and order tracking on WhatsApp and SMS.</li>
          </ul>
        </div>

        <!-- Footer -->
        <div style="border-top: 1px solid #E5E7EB; padding-top: 14px; font-size: 11px; color: #9CA3AF; text-align: center;">
          bookmyorder.online &bull; Bhopal, Madhya Pradesh &bull; team@bookmyorder<br />
          If you did not link this Google account, please contact support.bookmyorder.online@gmail.com
        </div>
      </div>
    `;

    return this.sendMail({
      to,
      subject,
      html,
      text: `Hello ${userName || 'Diner'},\nYour Google account (${to}) is successfully verified and linked to bookmyorder.online. You can now book tables and pre-order food seamlessly.`,
    });
  }

  // ==============================================================
  // 5. RESTAURANT APPROVAL & REJECTION EMAILS
  // ==============================================================
  async sendRestaurantApprovalEmail(to, restaurantName, loginEmail) {
    const subject = `🎉 Approved! Your Restaurant "${restaurantName}" is Live on BookMyOrder`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 28px; border: 1px solid #10B981; border-radius: 20px; background-color: #ffffff;">
        <h2 style="color: #14382B; margin: 0 0 6px;">bookmyorder.online Partner Network</h2>
        <h3 style="color: #059669; margin: 0 0 14px;">Congratulations, ${restaurantName}!</h3>
        <p style="color: #374151; font-size: 13px; line-height: 1.6;">Your partner registration has been reviewed and approved by the platform administration in Bhopal.</p>
        <div style="background-color: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 14px; padding: 16px; margin: 16px 0;">
          <p style="margin: 0; font-weight: bold; font-size: 13px; color: #065F46;">Next Step: Access Your Partner POS &amp; KDS</p>
          <p style="margin: 4px 0 0; font-size: 12px; color: #047857;">Log into your partner portal with your registered email (<strong>${loginEmail}</strong>) to manage live tables, walk-in guests, and menu pricing.</p>
        </div>
        <p style="color: #6B7280; font-size: 11px;">bookmyorder.online &bull; Priority Partner Network</p>
      </div>
    `;
    return this.sendMail({
      to,
      subject,
      html,
      text: `Your restaurant "${restaurantName}" is approved on BookMyOrder! Log in with ${loginEmail} to complete details.`,
    });
  }

  async sendRestaurantRejectionEmail(to, restaurantName, reason = '') {
    const subject = `Update Regarding Your Restaurant Registration: "${restaurantName}"`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 28px; border: 1px solid #EF4444; border-radius: 20px; background-color: #ffffff;">
        <h2 style="color: #14382B; margin: 0 0 6px;">bookmyorder.online Partner Network</h2>
        <h3 style="color: #DC2626; margin: 0 0 14px;">Registration Application Update</h3>
        <p style="color: #374151; font-size: 13px; line-height: 1.6;">Thank you for your interest in joining the BookMyOrder platform. After review, your application for <strong>${restaurantName}</strong> could not be approved at this time.</p>
        ${reason ? `<div style="background-color: #FEF2F2; border: 1px solid #FECACA; border-radius: 12px; padding: 14px; margin: 16px 0; color: #991B1B; font-size: 12px;"><strong>Reason / Notes:</strong> ${reason}</div>` : ''}
        <p style="color: #4B5563; font-size: 12px;">You may re-apply with corrected documentation and verified licenses.</p>
      </div>
    `;
    return this.sendMail({
      to,
      subject,
      html,
      text: `Your application for ${restaurantName} was reviewed. Notes: ${reason || 'Criteria not met.'}`,
    });
  }

  async sendDeOnboardingEmail(to, restaurantName, daysLeft = 7, customMessage = '') {
    const subject = `⚠️ Notice: De-Onboarding Schedule for "${restaurantName}" on BookMyOrder`;
    const messageBody = customMessage || `This is an official notice to inform you that your restaurant "${restaurantName}" will be decommissioned and removed from the BookMyOrder platform in ${daysLeft} days. If you wish to appeal or resolve any pending compliance items, please contact admin support promptly.`;

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 28px; border: 1px solid #F59E0B; border-radius: 20px; background-color: #ffffff;">
        <h2 style="color: #14382B; margin: 0 0 6px;">bookmyorder.online Administration</h2>
        <h3 style="color: #D97706; margin: 0 0 14px;">Notice of Platform Offboarding (${daysLeft}-Day Grace Period)</h3>
        <p style="color: #374151; font-size: 13px;">Dear Partner Management of <strong>${restaurantName}</strong>,</p>
        <div style="background-color: #FFFBEB; border: 1px solid #FDE68A; border-radius: 12px; padding: 16px; margin: 16px 0; color: #92400E; font-size: 12px; line-height: 1.6;">
          ${messageBody.replace(/\n/g, '<br/>')}
        </div>
        <p style="color: #6B7280; font-size: 11px;">Timeline: Automatic decommissioning will occur after ${daysLeft} days unless cancelled by administration.</p>
      </div>
    `;
    return this.sendMail({ to, subject, html, text: messageBody });
  }

  async sendStaffPayslipEmail(to, data) {
    const {
      employeeName,
      restaurantName,
      monthName,
      totalDaysInMonth,
      fullDays,
      halfDays,
      paidLeaves,
      unpaidAbsents,
      totalPayableDays,
      baseMonthlySalary,
      grossSalary,
      bonuses = 0,
      deductions = 0,
      netSalary,
    } = data;

    const subject = `💼 Salary Slip & Attendance Statement for ${monthName} - ${restaurantName}`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 650px; margin: 0 auto; padding: 28px; border: 1px solid #E5E7EB; border-radius: 20px; background-color: #ffffff;">
        <div style="border-bottom: 2px solid #14382B; padding-bottom: 14px; margin-bottom: 18px;">
          <h2 style="color: #14382B; margin: 0; font-size: 20px;">${restaurantName}</h2>
          <p style="color: #6B7280; font-size: 12px; margin: 4px 0 0;">Official Monthly Employee Payslip &amp; Attendance Breakdown</p>
        </div>

        <div style="background-color: #FAF8F5; padding: 14px 18px; border-radius: 14px; margin-bottom: 18px; border: 1px solid #E8E1D1;">
          <p style="margin: 3px 0; font-size: 13px; color: #111827;"><strong>Employee:</strong> ${employeeName}</p>
          <p style="margin: 3px 0; font-size: 12px; color: #4B5563;"><strong>Pay Period:</strong> ${monthName} (${totalDaysInMonth} Days)</p>
          <p style="margin: 3px 0; font-size: 12px; color: #4B5563;"><strong>Base Monthly CTC:</strong> ₹${(baseMonthlySalary || 0).toLocaleString()}</p>
        </div>

        <h3 style="color: #1F2937; font-size: 13px; margin-bottom: 8px;">🗓️ Monthly Attendance Breakdown</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 18px;">
          <tr style="background-color: #F3F4F6;">
            <th style="padding: 8px; text-align: left; border: 1px solid #E5E7EB;">Full Days Worked</th>
            <th style="padding: 8px; text-align: left; border: 1px solid #E5E7EB;">Half Days</th>
            <th style="padding: 8px; text-align: left; border: 1px solid #E5E7EB;">Paid Leaves</th>
            <th style="padding: 8px; text-align: left; border: 1px solid #E5E7EB;">Unpaid Absents</th>
            <th style="padding: 8px; text-align: right; border: 1px solid #E5E7EB;">Payable Days</th>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #E5E7EB;">${fullDays} days</td>
            <td style="padding: 8px; border: 1px solid #E5E7EB;">${halfDays} days (x 0.5)</td>
            <td style="padding: 8px; border: 1px solid #E5E7EB;">${paidLeaves} days</td>
            <td style="padding: 8px; border: 1px solid #E5E7EB; color: #DC2626;">${unpaidAbsents} days</td>
            <td style="padding: 8px; border: 1px solid #E5E7EB; text-align: right; font-weight: bold; color: #047857;">${totalPayableDays} days</td>
          </tr>
        </table>

        <h3 style="color: #1F2937; font-size: 13px; margin-bottom: 8px;">💵 Salary Computation</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 18px;">
          <tr>
            <td style="padding: 6px 0; color: #4B5563;">Prorated Base Pay (${totalPayableDays}/${totalDaysInMonth} days):</td>
            <td style="padding: 6px 0; text-align: right; font-weight: bold;">₹${(grossSalary || 0).toLocaleString()}</td>
          </tr>
          ${bonuses > 0 ? `<tr><td style="padding: 6px 0; color: #059669;">Performance Bonus:</td><td style="padding: 6px 0; text-align: right; color: #059669; font-weight: bold;">+ ₹${bonuses.toLocaleString()}</td></tr>` : ''}
          ${deductions > 0 ? `<tr><td style="padding: 6px 0; color: #DC2626;">Advance / Deductions:</td><td style="padding: 6px 0; text-align: right; color: #DC2626; font-weight: bold;">- ₹${deductions.toLocaleString()}</td></tr>` : ''}
          <tr style="border-top: 2px solid #E5E7EB;">
            <td style="padding: 10px 0; font-size: 14px; font-weight: bold; color: #111827;">Net Salary Disbursed:</td>
            <td style="padding: 10px 0; font-size: 18px; font-weight: 900; color: #047857; text-align: right;">₹${(netSalary || 0).toLocaleString()}</td>
          </tr>
        </table>

        <div style="border-top: 1px solid #E5E7EB; padding-top: 12px; margin-top: 12px; font-size: 11px; color: #9CA3AF; text-align: center;">
          Generated automatically via bookmyorder.online Partner Staff Management System.
        </div>
      </div>
    `;

    return this.sendMail({
      to,
      subject,
      html,
      text: `Hello ${employeeName},\nYour salary statement for ${monthName} at ${restaurantName} is ₹${(netSalary || 0).toLocaleString()} (${totalPayableDays} payable days out of ${totalDaysInMonth}). Net Disbursed: ₹${(netSalary || 0).toLocaleString()}.`,
    });
  }
}

export const emailService = new EmailService();
export default emailService;
